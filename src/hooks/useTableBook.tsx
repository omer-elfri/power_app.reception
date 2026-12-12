import React from "react";
import { TableParams, Table, useTable } from "./useTable";

import { Id, TableId } from "../types";
import { TypeWithTrace } from "../types/types";
import BedRoom from "../types/bedroom";

export type TableBook<T extends Object> = Omit<Table<TypeWithTrace<T>>, 'add'> & {
    add: (roomId: BedRoom.Id,
        newDatas: Partial<TypeWithTrace<T>>,
        others?: any,
    ) => Promise<TypeWithTrace<T>>,
    cancel: (id: Id) => Promise<TypeWithTrace<T>>,
}

export function useTableBook<T extends Object>(
    tableId: TableId, {
        filter = table => table.select('*'),
        ...others
    }: TableParams<TypeWithTrace<T>> = {},
): TableBook<T> {
    const mySupabase = useTable<TypeWithTrace<T>>(tableId, {
        ...others,
        filter: table => filter(table)
            // .is('canceled_at', null)
            .order('created_at', { ascending: true })
    });

    const add = React.useCallback(async (
        roomId: BedRoom.Id,
        newDatas: Partial<TypeWithTrace<T>>,// props?: Object
    ): Promise<TypeWithTrace<T>> => {
        return mySupabase.add({...newDatas, room_id: roomId});
    }, []);

    const cancel = React.useCallback(async (id: Id) => {
        return await mySupabase.update(id, {
            canceled_at: new Date(),
        } as Partial<TypeWithTrace<T>>);
    }, [mySupabase.update]);

    return { ...mySupabase, add, cancel };
}

