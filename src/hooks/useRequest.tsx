'use client';

import React from "react";

import { useDataContext } from "../hooks";
import { useAuth } from "./useAuth";
import { useVisual } from "./useVisual";
import { useAnalysis } from "./useAnalysis";

import { Id, PriorityId, } from "../types";
import Employer from "../types/employer";
import BedRoom from "../types/bedroom";
import { CheckType, CustomerType, MoveType, } from "../types/types";
import { getFrenchDate } from "../tools/date";

export type RequestContext = {
    switch_power: (roomId: BedRoom.Id, power: boolean | null) => void,

    addIssue: (roomId: BedRoom.Id, priority: PriorityId,
        message: string, description?: string) => Promise<void>,
    deleteIssue: (issueId: Id) => Promise<void>,

    check_in: (roomId: BedRoom.Id, check: Partial<CheckType>, customer: Partial<CustomerType>) => Promise<void>,
    check_move: (roomId: BedRoom.Id, roomIdB: BedRoom.Id,
        price: number, description?: string) => Promise<void>,
    check_out: (roomId: BedRoom.Id) => Promise<void>,

    clean_room: (roomId: BedRoom.Id, valletId: Employer.Id,
        description?: string) => Promise<void>,
    clean_done: (roomId: BedRoom.Id) => Promise<void>,
    clean_cancel: (roomId: BedRoom.Id) => Promise<void>,

    new_book: (roomId: BedRoom.Id, in_at: Date, out_at: Date,
        customer: CustomerType, description?: string) => Promise<void>,
    cancel_booked: (bookId: Id) => Promise<void>,
}

export function RequestProvider({ children }: { children: React.ReactNode }) {
    const { cleaners } = useAuth();
    const { addAlert, checkAlert, } = useVisual();
    const { bedRooms, updateBedRoom, getBookedPeriod } = useAnalysis();
    const {  issue_book, clean_book, check_book, reservation_book } = useDataContext();


    const switch_power = React.useCallback((roomId: BedRoom.Id, power: boolean | null) => {
        checkAlert(() => {
            updateBedRoom(roomId, (power === null)
                ? { connected: false } : { connected: true, power } );
            throw ['sucess', `La chambre ${roomId} est ${power === null ?
                "déconnectée" : power ? "alimentée" : "éteinte"}`];
        });
    }, [updateBedRoom]);


    const addIssue = React.useCallback(async (roomId: BedRoom.Id,
        priority: PriorityId, message: string, description?: string
    ) => {
        await checkAlert(async () => {
            await issue_book.add(roomId, { priority, message, description });
            throw ['sucess', `Chambre ${roomId}`, `Issue ajoutée avec succès !`];
        });
    }, [issue_book]);

    const deleteIssue = React.useCallback(async (issueId: Id) => {
        await checkAlert(async () => {
            const issue = issue_book.list.getId(issueId);
            if (!issue) throw ['error', `Issue introuvable !`];
            await issue_book.cancel(issueId);
            throw ['sucess', `Issue ${issue.priority} retirée`,
                `Issue CH ${issue.room_id} retirée avec succès !`];
        });
    }, [issue_book]);


    const check_in = React.useCallback(async (roomId: BedRoom.Id, check: Partial<CheckType>, customer: Partial<CustomerType>) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (room.check_in) throw ['error', `La chambre ${roomId} est déja en check in`];

            if (customer.name === "") throw ['error', `Renseignez le nom du client`];
            if (!check.price || check.price < 0) throw ['error', `Le prix ne peut pas être négatif`];

            await check_book.add(roomId, check, customer);
            throw ['sucess', `Chambre ${roomId} vendue`, `Vendue à ${customer.sexe} ${customer.name?.toUpperCase()}`];
        });
    }, [check_book, bedRooms]);

    const check_move = React.useCallback(async (roomId: BedRoom.Id,
        toRoomId: BedRoom.Id, price: number, description?: string
    ) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            const toRoom = bedRooms[toRoomId];
            if (!room) throw ['error', `La chambre ${roomId} n'existe pas ou est désactivée`];
            if (!room) throw ['error', `La chambre ${toRoomId} n'existe pas ou est désactivée`];

            if (!room.check_in) throw ['error', `La chambre ${roomId} n'est pas en check in`];
            if (toRoom.check_in) throw ['error', `La chambre cible ${toRoom.id} est déjà en check in`];
            const { check_in: { customer } } = room;

            const action: MoveType = { status: 'CHECK_MOVE', customer_id: customer.id,
                room_id: toRoomId, from_room_id: roomId, price, description, date: new Date() }
            await check_book.update(room.check_in.id, {
                room_id: toRoomId, history: [...room.check_in.history, action] });
            throw ['sucess', `Changement de chambre : ${roomId} => ${toRoomId}`,
                `${customer.sexe} ${customer.name.toUpperCase()} s'est déplacé`];
        });
    }, [check_book, bedRooms]);

    const check_out = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];

            if (!room.check_in) throw ['error', `La chambre ${roomId} n'est pas en check in`];
            const { customer, restaurant } = room.check_in;

            const toPay = restaurant.reduce((res, food) => res + food.price, 0);
            if (toPay !== 0) addAlert(['warning', `Restauration CH - ${roomId}`,
                `Le client ${customer.name.toUpperCase()} de la doit solder ${toPay} au restaurant`]);

            await check_book.update(room.check_in.id, { out_at: new Date() });
            throw ['sucess', `Check out ${roomId}`, `${customer.sexe} ${customer.name.toUpperCase()} a libéré`];
        });
    }, [check_book, bedRooms]);


    const clean_room = React.useCallback(async (roomId: BedRoom.Id,
        valetId: Employer.Id, description?: string
    ) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (room.cleaning) throw ['error', `La chambre ${roomId} est déjà à néttoyer`];

            const valet = cleaners.find(cleaner => cleaner.id === valetId) ?? null;
            if (!valet) throw ['error', `Le vallet ${valetId} est introuvable`];

            await clean_book.add(roomId, {  valet_id: valetId, description });
            throw ['sucess', `Néttoyage ${roomId}`, `Attribué à ${valet.sexe} ${valet.name}`];
        });
    }, [clean_book, bedRooms, cleaners]);

    const clean_done = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`];
            if (!room.cleaning) throw ['error', `La chambre ${roomId} n'est pas à néttoyer`];

            await clean_book.update(room.cleaning.id, { done_at: new Date() });
            throw ['sucess', `Néttoyage ${roomId}`, `Chambre propre - ${
                room.cleaning.valet?.sexe+" "+room.cleaning.valet?.name}`];
        });
    }, [clean_book, bedRooms]);

    const clean_cancel = React.useCallback(async (roomId: BedRoom.Id) => {
        await checkAlert(async () => {
            const room = bedRooms[roomId];
            if (!room) throw ['error', `Cette chambre ${roomId} n'existe pas ou est désactivée`]
            if (!room.cleaning) throw ['error', `La chambre ${roomId} n'est pas à néttoyer`];

            await clean_book.cancel(room.cleaning.id);
            throw ['sucess', `Annulation néttoyage ${roomId}`, `Le néttoyage a été annulé`];
        });
    }, [clean_book, bedRooms]);


    const new_book = React.useCallback(async (
        roomId: BedRoom.Id, in_at: Date, out_at: Date,
        customer: CustomerType, description?: string
    ) => {
        await checkAlert(async () => {
            const isBooked = getBookedPeriod(in_at, out_at).getRoomId(roomId);
            if (isBooked) throw ['error', `Nouvelle réservation CH - ${roomId}`,
                `Réservée par ${isBooked.customer.name.toUpperCase()} du
                ${getFrenchDate(isBooked.in_at)} au ${getFrenchDate(isBooked.out_at)}`];
            await reservation_book.add(roomId, { in_at, out_at, description }, customer);
            throw ['sucess', `Réservation chambre ${roomId}`,
                `Réservée par Mr / Mme ${customer.name} du 
                ${getFrenchDate(in_at)} au ${getFrenchDate(out_at)}`];
        });
    }, [reservation_book, getBookedPeriod]);

    const cancel_booked = React.useCallback(async (bookId: Id) => {
        await checkAlert(async () => {
            const room_rsv = reservation_book.list.getId(bookId);
            if (!room_rsv) throw ['error', `La reservation ${bookId} est introuvable'`];

            await reservation_book.cancel(bookId);
            throw ['sucess', `Annulation réservation chambre ${room_rsv.room_id}`,
                `La réservation de Mr / Mme ${room_rsv.customer.name.toUpperCase()} du
                ${getFrenchDate(room_rsv.in_at)} au ${getFrenchDate(room_rsv.out_at)} est annulée`];
        });
    }, [reservation_book]);


    return (
        <requestContext.Provider value={{
            switch_power, addIssue, deleteIssue,
            check_in, check_move, check_out,
            clean_room, clean_done, clean_cancel,
            new_book, cancel_booked,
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

