'use client';

import React from "react";
import { useAuth } from "./useAuth";
import { LocalBook, TypeWithTrace, useLocalData } from "./useBook";
import { Config, ConfigType, useConfig } from "./useConfig";

import { IssueType, CleanType, CustomerType, ReservationType, RestaurantType } from "../types/types";
import BedRoom from "../types/bedroom";
import { supabase } from "../tools/supabase";
import { sendNotification } from "@tauri-apps/plugin-notification";
import { getDate } from "../tools/date";

type DataContextType = {
    bedroom_table: Config<BedRoom.Type>,
    bedroom_categories: ConfigType<BedRoom.Category.Type>[],

    issue_book: LocalBook<IssueType>,
    cleaning_book: LocalBook<CleanType>,
    customer_book: LocalBook<CustomerType>,
    reservation_book: LocalBook<ReservationType>,
    restaurant_book: LocalBook<RestaurantType>,
};

export function DataProvider({ children }: {
    children: React.ReactNode,
}) {
    const { employer_table, logged } = useAuth();

    const bedroom_table = useConfig<BedRoom.Type>('bedroom_table', {
        filter: table => table.select(`*,
            category:bedroom_ctg_table(*),
            lastClean:last_clean(*,valet:cleaning_valet(*))`)
            .is('disabled', false),
        listenTables: [ 'bedroom_ctg_table', 'employer_table', 'cleaning_book' ],
    });

    const bedroom_categories = React.useMemo(() => {
        return Array.from( new Map( bedroom_table.list
            .map(room => [ room.category_id, room.category ])
        ).values() ).sort((a, b) => a.price - b.price);
    }, [bedroom_table.list]);


    const issue_book = useLocalData<IssueType>('issue_book');

    const cleaning_book = useLocalData<CleanType>('cleaning_book', {
        filter: table => table.select(`*,valet:cleaning_valet(*)`),
        listenTables: [ 'employer_table' ],
        onChange: payload => {
            const line = (payload.eventType === 'INSERT' ? payload.new : payload.old) as TypeWithTrace<CleanType>;
            const body = `CH ${line.room_id} - ${line.valet?.sexe} ${line.valet?.name} du ${getDate(line.created_date)}`;
            const event =
                (payload.eventType === 'INSERT') ? "NEW" :
                (payload.eventType === 'DELETE') ? "DELETED" :
                (line.done) ? "DONE" :
                (line.cancel_date) ? "CANCELED" :
                (payload.eventType === 'UPDATE') ? "UPDATED" : null;
            switch (event) {
                case 'NEW': sendNotification({ title: "Entretien ajouté", body }); break;
                case 'DONE': sendNotification({ title: "Entretien terminé", body }); break;
                case 'UPDATED': sendNotification({ title: "Entretien modifié", body }); break;
                case 'CANCELED': sendNotification({ title: "Entretien annulé", body }); break;
                case 'DELETED': sendNotification({ title: "Entretien supprimé", body }); break;
            }
        },
    });

    const customer_book = useLocalData<CustomerType>('customer_book', {
        filter: table => {
            const start = new Date(); start.setHours(0, 0, 0, 0);
            const end = new Date(start); end.setDate(end.getDate() + 1);
            return table.select('*').or(`end.is.null,and(end.gte.${start.toISOString()},end.lt.${end.toISOString()})`);
        }
    });

    const reservation_book = useLocalData<ReservationType>('reservation_book', {
        filter: table => {
            const start = new Date(); start.setHours(0, 0, 0, 0);
            return table.select('*').or(`end_date.gte.${start.toISOString()}`);
        }
    });

    const restaurant_book = useLocalData<RestaurantType>('restaurant_book', {
        filter: () => supabase.rpc('get_active_restaurants'),
        listenTables: [ 'customer_book' ],
        onChange: payload => {
            const line = (payload.eventType === 'INSERT' ? payload.new : payload.old) as TypeWithTrace<RestaurantType>;
            const body = `CH ${line.room_id} - ${line.article} (${line.quantity}) du ${getDate(line.created_date)}`;
            const event =
                (payload.eventType === 'INSERT') ? "NEW" :
                (payload.eventType === 'DELETE') ? "DELETED" :
                (line.paid) ? "PAID" :
                (line.cancel_date) ? "CANCELED" :
                (payload.eventType === 'UPDATE') ? "UPDATED" : null;
            switch (event) {
                case 'NEW': sendNotification({ title: "Nouvelle restauration", body }); break;
                case 'PAID': sendNotification({ title: "Restauration soldée", body }); break;
                case 'UPDATED': sendNotification({ title: `Restauration modifiée`, body }); break;
                case 'CANCELED': sendNotification({ title: `Restauration annulée`, body }); break;
                case 'DELETED': sendNotification({ title: `Restauration supprimée`, body }); break;
            }
        },
    });


    React.useEffect(() => { // get employer_table when bot connected
        employer_table.read();
    }, []);

    React.useEffect(() => { // get books if authentificated
        if (logged) {
            bedroom_table.read();
            issue_book.read();
            cleaning_book.read();
            customer_book.read();
            reservation_book.read();
            restaurant_book.read();
        }
    }, [logged]);


    return (
        <dataContext.Provider value={{
            bedroom_table,
            bedroom_categories,

            issue_book,
            cleaning_book,
            customer_book,
            restaurant_book,
            reservation_book,
        }}>
            { children }
        </dataContext.Provider>
    );
}


const dataContext = React.createContext<DataContextType | null>(null);

export function useDataContext() {
    const context = React.useContext(dataContext);
    if (!context)
        throw new Error("useContext doit être utilisé dans ContextProvider");
    return context;
}

