'use client';

import React from "react";
import { useDataContext } from ".";
import { useAuth } from "./useAuth";
import { useVisual } from "./useVisual";
import { useAnalysis } from "./useAnalysis";

import { Id, } from "../types";
import { CheckInType, CustomerType, IssueType, ReservationType } from "../types/types";
import Employer from "../types/employer";
import BedRoom from "../types/bedroom";
import { getFrenchDate } from "../tools/date";

export type CheckInProps = Omit<CheckInType, 'status' | 'start' | 'end'> & { night: number };

export type RequestContext = {
    switch_power: (roomId: BedRoom.Id, power: boolean | null) => void,
    addIssue: (roomId: BedRoom.Id, issue: IssueType) => Promise<void>,
    deleteIssue: (roomId: BedRoom.Id, issueId: number) => Promise<void>,

    check_in: (roomId: BedRoom.Id, props: Omit<CustomerType, 'actions'>, price: number) => Promise<void>,
    check_move: (roomId: BedRoom.Id, roomIdB: BedRoom.Id, price: number, description?: string) => Promise<void>,
    check_out: (roomId: BedRoom.Id) => Promise<void>,

    clean_room: (roomId: BedRoom.Id, valletId: Employer.Id, description?: string) => Promise<void>,
    clean_done: (roomId: BedRoom.Id) => Promise<void>,
    clean_cancel: (roomId: BedRoom.Id) => Promise<void>,

    book: (roomId: BedRoom.Id, props: ReservationType) => Promise<void>,
    cancel_book: (bookId: Id) => Promise<void>,
}

export function RequestProvider({ children }: { children: React.ReactNode }) {
    const { cleaners } = useAuth();
    const { addAlert, checkAlert, } = useVisual();
    const { bedRooms, updateBedRoom, getBookedPeriod, } = useAnalysis();
    const { issue_book, cleaning_book, customer_book, reservation_book, restaurant_book } = useDataContext();


    const switch_power = React.useCallback((roomId: BedRoom.Id, power: boolean | null) => {
        checkAlert(() => {
            updateBedRoom(roomId, (power === null)
                ? { connected: false } : { connected: true, power } );
            throw ['sucess', `La chambre ${roomId} est ${power === null ?
                "déconnectée" : power ? "alimentée" : "éteinte"}`];
        });
    }, [updateBedRoom]);

    const addIssue = React.useCallback(async (roomId: BedRoom.Id, issue: IssueType) => {
        await checkAlert(async () => {
            await issue_book.add(roomId, issue);
            throw ['sucess', `Chambre ${roomId}`, `Issue ajoutée avec succès !`];
        });
    }, [issue_book]);

    const deleteIssue = React.useCallback(async (roomId: BedRoom.Id, issueId: number) => {
        await checkAlert(async () => {
            await issue_book.cancel(issueId);
            throw ['sucess', `Chambre ${roomId}`, `Issue ${issueId+1} retiré avec succès !`];
        });
    }, [issue_book]);


    const check_in = React.useCallback(async (roomId: BedRoom.Id, customer: Omit<CustomerType, 'actions'>, price: number) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (room.customer) throw ['error', `La chambre ${roomId} est déja en check in`];

            if (customer.name === "") throw ['error', `Renseignez le nom du client`];
            if (price < 0) throw ['error', `Le prix ne peut pas être négatif`];

            const action: CheckInType = { status: 'CHECK_IN', room_id: roomId, price, datas: { customer }, date: new Date() };
            await customer_book.add(roomId, { ...customer, actions: [action] });
            throw ['sucess', `La chambre ${roomId} vendue`, `Vendue à ${customer.sexe} ${customer.name.toUpperCase()}`];
        });
    }, [customer_book, bedRooms]);

    const check_move = React.useCallback(async (roomId: BedRoom.Id, toRoomId: BedRoom.Id, price: number, description?: string) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            const { customer } = room;
            const toRoom = bedRooms[toRoomId];

            if (!customer) throw ['error', `La chambre ${roomId} n'est pas en check in`];
            if (toRoom.customer) throw ['error', `La chambre cible ${toRoom.id} est déjà en check in`];

            const action: CheckInType = { status: 'CHECK_MOVE', room_id: toRoomId, fromRoomId: roomId, price, description, date: new Date() }
            await customer_book.update(customer.id, { room_id: toRoomId, actions: [action, ...customer.actions,] });
            throw ['sucess', `Changement de chambre : ${roomId} => ${toRoomId}`, `${customer.sexe} ${customer.name.toUpperCase()} s'est déplacé`];
        });
    }, [customer_book, bedRooms]);

    const check_out = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            const { customer } = room;

            if (!customer) throw ['error', `La chambre ${roomId} n'est pas en check in`];

            const toPay = customer?.restaurant.reduce((res, food) => res + food.price, 0);
            if (toPay !== 0) addAlert(['warning', 'Restauration', `Le client ${customer.name.toUpperCase()} de la chambre ${roomId} doit solder ${toPay} au restaurant`]);

            const action: CheckInType = { status: 'CHECK_OUT', room_id: roomId, date: new Date() };
            await customer_book.update(customer.id, { actions: [action, ...customer.actions], end: new Date() });
            throw ['sucess', `Check out ${roomId}`, `${customer.sexe} ${customer.name.toUpperCase()} a libéré`];
        });
    }, [customer_book, restaurant_book.list]);


    const clean_room = React.useCallback(async (roomId: BedRoom.Id, valetId: Employer.Id, description?: string) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (room.cleaning) throw ['error', `La chambre ${roomId} est déjà à néttoyer`];

            const valet = cleaners.find(cleaner => cleaner.id === valetId) ?? null;
            if (!valet) throw ['error', `Le vallet ${valetId} est introuvable`];

            await cleaning_book.add(roomId, { valet_id: valetId }, description);
            throw ['sucess', `Néttoyage ${roomId}`, `Attribué à ${valet.sexe} ${valet.name}`];
        });
    }, [bedRooms, cleaning_book.add, cleaners]);

    const clean_done = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (!room.cleaning) throw ['error', `La chambre ${roomId} n'est pas à néttoyée`];

            await cleaning_book.update(room.cleaning.id, { done: new Date() });
            throw ['sucess', `Néttoyage ${roomId}`, `Chambre propre - ${room.cleaning.valet ? room.cleaning.valet.sexe+" "+room.cleaning.valet.name : "..."}`];
        });
    }, [bedRooms, cleaning_book]);

    const clean_cancel = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`]
            if (!room.cleaning) throw ['error', `La chambre ${roomId} n'est pas à néttoyer`];

            await cleaning_book.cancel(room.cleaning.id);
            throw ['sucess', `Annulation néttoyage ${roomId}`, `Le néttoyage a été annulé`];
        });
    }, [bedRooms, cleaning_book]);


    const book = React.useCallback(async (roomId: BedRoom.Id, props: ReservationType) => {
        await checkAlert(async () => {
            const bookedInPeriod = getBookedPeriod(props.start_date, props.end_date);
            const isBooked = bookedInPeriod.find(booked => booked.room_id === roomId);
            if (isBooked) throw ['error', `La chambre ${roomId} à déjà été réservée par ${isBooked.name.toUpperCase()} du ${getFrenchDate(isBooked.start_date)} au ${isBooked.end_date ? getFrenchDate(isBooked.end_date) : '...'}`];
            await reservation_book.add(roomId, props);
            throw ['sucess', `Réservation chambre ${roomId}`, `Réservée par Mr / Mme ${props.name} du ${getFrenchDate(props.start_date)} au ${getFrenchDate(props.end_date)}`];
        });
    }, [reservation_book, getBookedPeriod]);

    const cancel_book = React.useCallback(async (bookId: Id) => {
        await checkAlert(async () => {
            const room_rsv = reservation_book.getId(bookId);
            if (!room_rsv) throw ['error', `La reservation ${bookId} est introuvable'`];

            await reservation_book.cancel(bookId);
            throw ['sucess', `Annulation réservation chambre ${room_rsv.room_id}`, `La réservation de Mr / Mme ${room_rsv.name.toUpperCase()} du ${getFrenchDate(room_rsv.start_date)} au ${getFrenchDate(room_rsv.end_date)} est annulée`];
        });
    }, [reservation_book]);

    return (
        <requestContext.Provider value={{
            switch_power, addIssue, deleteIssue, // updateIssue,
            check_in, check_move, check_out,
            clean_room, clean_done, clean_cancel,
            book, cancel_book,
        }}> {children}
        </requestContext.Provider>
    );
}

const requestContext = React.createContext<RequestContext | null>(null);

export function useRequest() {
    const context = React.useContext(requestContext);
    if (!context)
        throw new Error("useRequestContext doit être utilisé dans RequestProvider");
    return context;
}

