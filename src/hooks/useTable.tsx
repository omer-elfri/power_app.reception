import React from "react";
import { useVisual } from "./useVisual";

import { TableId } from "../types";
import { wait } from "../tools";
import { supabase } from "../tools/supabase";
import { parseDates, strToDate } from "../tools/date";

import { PostgrestFilterBuilder, PostgrestQueryBuilder, RealtimePostgresChangesPayload } from "@supabase/supabase-js";
export type SupabaseSlt = PostgrestQueryBuilder<any, any, any, TableId, unknown>;
export type SupabaseSelect = PostgrestFilterBuilder<any, any, any, any[], TableId, unknown, "GET" | "RPC", false>;

export type Table<R extends Object> = {
    list: R[],
    read: () => Promise<R[] | null>,
    select: (
        handler: (table: SupabaseSlt) => SupabaseSelect,
    ) => Promise<R[]>,
    add: (newDatas: Partial<R>, props?: Object) => Promise<R>,
    update: (id: string | number, updatedDatas: Partial<R>) => Promise<R>,
};

export type TableParams<R extends Object> = {
    get?: () => R[],
    filter?: (table: SupabaseSlt) => SupabaseSelect,
    onChange?: (payload: RealtimePostgresChangesPayload<Object>) => void,
    listenTables?: readonly TableId[],
}

export function useTable<R extends { id: string | number}>(
    tableId: TableId, {
        get, onChange,
        filter = table => table.select('*'),
        listenTables = [],
    }: TableParams<R> = {},
): Table<R> {
    const [datas, setDatas] = React.useState<R[]>(
        strToDate<R[]>(localStorage.getItem(tableId) ?? "[]") ); // local storage
    const { loading, setLoading } = useVisual();

    React.useEffect(() => { read(); }, [get]);

    React.useEffect(() => { // realtime
        const channel = supabase.channel(`realtime-${tableId}`);
        const tab = new Set([tableId, ...listenTables]);
        
        tab.forEach(tableId2 => {
            channel.on('postgres_changes', {
                event: '*', schema: 'public', table: tableId2,
            }, payload => {
                if (tableId2 === tableId)
                    onChange?.(payload);
                read();
            });
        });
        channel.subscribe((status) => {
            if (status === 'SUBSCRIBED') read();
        })
        return () => { supabase.removeChannel(channel); }
    }, []);

    const manager = React.useCallback(async (
        handler: () => Promise<any>,
    ): Promise<any> => {
        try {
            const res = await handler();
            return res;
        }
        catch(err: any) {
            setLoading(false);
            throw ['error', err.message];
        }
    }, []);

    const read = React.useCallback(async (): Promise<R[] | null> => {
        if (loading) return null;
        setLoading(true);

        const res = get?.() ?? ( filter ?
            await manager(async () => {
                const { data, error } = await filter( supabase.from(tableId) );
                if (error) throw Error(`Get à échoué: ${error.message} !`);
                return parseDates(data);
            }) : []
        ) as R[];
        setLoading(false); setDatas(res);
        localStorage.setItem(tableId, JSON.stringify(res));
        return res;
    }, [loading]);

    const select = React.useCallback(async (
        handler: (table: SupabaseSlt) => SupabaseSelect,
    ): Promise<R[]> => {
        const { error, data } = await handler(
            supabase.from(tableId) );
        if (error) return [];
        return (data ?? []) as unknown as R[];
    }, []);

    const add = React.useCallback(async (
        newDatas: Partial<R>,// props?: Object
    ): Promise<R> => {
        setLoading(true); await wait(2000);

        const res = await manager(async () => {
            const { error } = await supabase.from(tableId)
                .insert({...newDatas} as any);
            if (error) throw Error(`L'ajout a échoué: ${error.message} !`);
            await read();
        });
        return res;
    }, []);

    const update = React.useCallback(async (
        id: string | number, updatedDatas: Partial<R>
    ): Promise<R> => {
        setLoading(true); await wait(2000);

        const res = await manager(async () => {
            const { error } = await supabase.from(tableId)
                .update(updatedDatas as any).eq('id', id);
            if (error) throw Error(`La modification a échoué: ${error.message} !`);
            setDatas(datas => datas.updateId(id, updatedDatas));
            await read();
        });
        return res;
    }, []);

    return { list: datas, read, select, add, update };
}

