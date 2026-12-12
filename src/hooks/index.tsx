'use client';
import React from "react";

import { useAuth } from "./useAuth";
import { Table, useTable } from "./useTable";
import { TableBook, useTableBook } from "./useTableBook";

import { TypeWithTrace,
    IssueType, CleanType, CheckType,
    ReservationType, RestaurantType,
    CustomerType,
} from "../types/types";

import BedRoom from "../types/bedroom";
import { getDate } from "../tools/date";
import { sendNotification } from "@tauri-apps/plugin-notification";
import { tableIds } from "../types";
import { f } from "../tools";

type DataContextType = {
    bedroom_table: Table<BedRoom.Type>,
    bedroom_ctg_table: Table<BedRoom.Category.Type>,

    issue_book: TableBook<IssueType>,
    clean_book: TableBook<CleanType>,
    check_book: TableBook<CheckType>,
    customer_list: TableBook<CustomerType>,
    reservation_book: TableBook<ReservationType>,
    restaurant_book: TableBook<RestaurantType>,
};

export function DataProvider({ children }: {
    children: React.ReactNode,
}) {
    const { employer_table, logged } = useAuth();

    const bedroom_table = useTable<BedRoom.Type>('bedroom_table', {
        filter: table => table.select(`*,
            category:bedroom_ctg_table(*),
            issues:issue_book(*),

            cleans:cleaning_book(*,
                valet:employer_table!cleaning_book_valet_id_fkey(*)),
            checks:check_book(*,
                customer:customer_list(*),
                restaurant:restaurant_book(*)),
            reservations:reservation_book(*,
                customer:customer_list(*)),
            restaurant:restaurant_book(*,
                check:check_book(*),
                customer:customer_list(*)),
            
            last_clean:last_clean(*,
                valet:employer_table!cleaning_book_valet_id_fkey(*)),
            last_check:last_check(*)
        `),
        listenTables: tableIds,
    });

    const bedroom_ctg_table = useTable<BedRoom.Category.Type>('bedroom_ctg_table', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => [room.category]);
        }, [bedroom_table.list]),
    });

    const issue_book = useTableBook<IssueType>('issue_book', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => room.issues);
        }, [bedroom_table.list]),
    });

    const clean_book = useTableBook<CleanType>('cleaning_book', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => room.cleans);
        }, [bedroom_table.list]),
        onChange: payload => {
            const line = (payload.eventType === 'INSERT' ? payload.new : payload.old) as TypeWithTrace<CleanType>;
            const body = `CH ${line.room_id} - ${line.valet?.sexe} ${line.valet?.name} du ${getDate(line.created_at)}`;
            const event =
                (payload.eventType === 'INSERT') ? "NEW" :
                (payload.eventType === 'DELETE') ? "DELETED" :
                (line.done_at) ? "DONE" :
                (line.canceled_at) ? "CANCELED" :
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

    const check_book = useTableBook<CheckType>('check_book', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => room.checks);
        }, [bedroom_table.list]),
    });

    const customer_list = useTableBook<CustomerType>('customer_list', {
    });

    const reservation_book = useTableBook<ReservationType>('reservation_book', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => room.reservations);
        }, [bedroom_table.list]),
    });

    const restaurant_book = useTableBook<RestaurantType>('restaurant_book', {
        get: React.useCallback(() => {
            return f(bedroom_table.list, room => room.restaurant);
        }, [bedroom_table.list]),
        onChange: payload => {
            const line = (payload.eventType === 'INSERT' ? payload.new : payload.old) as TypeWithTrace<RestaurantType>;
            const body = `CH ${line.check?.room_id} - ${line.article} (${line.quantity}) du ${getDate(line.created_at)}`;
            const event =
                (payload.eventType === 'INSERT') ? "NEW" :
                (payload.eventType === 'DELETE') ? "DELETED" :
                (line.paid) ? "PAID" :
                (line.canceled_at) ? "CANCELED" :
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
        if (logged) bedroom_table.read();
    }, [logged]);


    return (
        <dataContext.Provider value={{
            bedroom_table, bedroom_ctg_table, issue_book,
            clean_book, check_book, customer_list,
            reservation_book, restaurant_book,
        }}>{ children }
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

