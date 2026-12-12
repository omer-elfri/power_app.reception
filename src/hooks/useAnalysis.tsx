'use client';

import React from "react";
import { useDataContext } from ".";

import { TypeWithTrace, ReservationType, } from "../types/types";
import BedRoom from "../types/bedroom";

export type AnalysisType = {
    powered: BedRoom.Type[],
    solded: BedRoom.Type[],
    free: BedRoom.Type[],
    cleaning: BedRoom.Type[],
    issues: BedRoom.Type[],
    obsolet: BedRoom.Type[],
    critics: BedRoom.Type[],
    booked: BedRoom.Type[],
    nb_restauration: number,
}

export type AnalysisContext = {
    analysis: AnalysisType;
    bedRooms: BedRoom.Map;
    bedRoomTab: BedRoom.Type[];
    updateBedRoom: (roomId: BedRoom.Id,
        props: Partial<BedRoom.Type>) => void;
    isObsolet: (roomId: string) => boolean,

    getBookedPeriod: (start?: Date, end?: Date | null) => TypeWithTrace<ReservationType>[],
}

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
    const { bedroom_table, clean_book, check_book,
        reservation_book, restaurant_book } = useDataContext();
    const [bedRooms, setBedRooms] = React.useState<BedRoom.Map>({});

    const bedRoomTab = React.useMemo<BedRoom.Type[]>(() => {
        return Object.values(bedRooms)
            .sort((a, b) => parseInt(a.id) - parseInt(b.id))
            .filter(room => !room.disabled);
    }, [bedRooms]);

    const updateBedRoom = React.useCallback((
        roomId: BedRoom.Id,
        props: Partial<BedRoom.Type>,
    ) => {
        setBedRooms(datas => {
            const oldRoom = datas[roomId];
            const newRoom = { ...oldRoom, ...props, };
            return { ...datas, [roomId]: newRoom };
        });
    }, []);

    
    const isObsolet = React.useCallback((roomId: BedRoom.Id) => {
        const room = bedRooms[roomId];
        const obsoletDay = new Date(Date.now() - 3*24*60*60*1000);

        const cleaned_at = room.last_clean?.done_at;
        const checkout_at = room.last_check?.out_at;

        if (!cleaned_at) return false;
        return (
            !room.check_in && cleaned_at < obsoletDay ||
            !!checkout_at && cleaned_at < checkout_at
        );
    }, [bedRooms]);

    
    const analysis: AnalysisType = React.useMemo(() => ({
        powered: bedRoomTab.filter(room => room.power),
        solded: bedRoomTab.filter(room => room.check_in),
        free: bedRoomTab.filter(room => !room.check_in),
        cleaning: bedRoomTab.filter(room => room.cleaning),
        issues: bedRoomTab.filter(room => room.issues.length),
        obsolet: bedRoomTab.filter(room => isObsolet(room.id)),
        critics: bedRoomTab.filter(room => room.issues.length || isObsolet(room.id)),
        booked: bedRoomTab.filter(room => room.booked),
        nb_restauration: restaurant_book.list.reduce((res, resto) => res + resto.quantity, 0),
    }), [bedRoomTab, isObsolet, restaurant_book]);


    const getBookedPeriod = React.useCallback((
        start?: Date, end?: Date | null
    ) => {
        start ??= new Date();
        start.setHours(0, 0, 0, 0);
        end ??= new Date(start.getTime() + 24*60*60*1000);
        end.setHours(13, 0, 0, 0);
        return reservation_book.list.filter(rsv =>
            rsv.in_at < end && start < rsv.out_at);
    }, [reservation_book]);

    
    React.useEffect(() => {
        setBedRooms(bedRooms => Object.fromEntries(
            bedroom_table.list.map(room => {
                const last_clean = room.last_clean?.id ? room.last_clean : null;
                const last_check = room.last_check?.id ? room.last_check : null;

                const cleaning = clean_book.list.getRoomId(room.id, clean => !clean.done_at);
                const check_in = check_book.list.getRoomId(room.id, check => !check.out_at);

                return ([ room.id, {
                    ...bedRooms[room.id], ...room,
                    last_clean, cleaning, clean: last_clean ?? cleaning,
                    last_check, check_in, check: last_check ?? check_in,
                    booked: getBookedPeriod().getRoomId(room.id),
                } ]);
            })
        ) );
    }, [bedroom_table, getBookedPeriod, clean_book, check_book]);



    return (
        <analysisContext.Provider value={{
            analysis, isObsolet, getBookedPeriod,
            bedRooms, bedRoomTab, updateBedRoom,
        }}> { children }
        </analysisContext.Provider>
    );
}

const analysisContext = React.createContext<AnalysisContext | null>(null);

export function useAnalysis() {
    const context = React.useContext(analysisContext);
    if (!context)
        throw new Error("useAnalysisContext doit être utilisé dans AnalysisProvider");
    return context;
}

