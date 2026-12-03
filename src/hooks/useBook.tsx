import React from "react";
import { SupabaseObject, useSupabase } from "./useSupabase";

import { Id, TableId } from "../types";
import BedRoom from "../types/bedroom";
import { PostgrestFilterBuilder, PostgrestQueryBuilder } from "@supabase/supabase-js";
import Employer from "../types/employer";
import { useAuth } from "./useAuth";

export type SupabaseSlt = PostgrestQueryBuilder<any, any, any, TableId, unknown>;
export type SupabaseSelect = PostgrestFilterBuilder<any, any, any, any[], TableId, unknown, "GET" | "RPC", false>;

export type TypeWithTrace<T> = T & {
    id: Id,
    room_id: BedRoom.Id,
    created_by: Employer.Id,
    created_date: Date,
    description?: string,
} & ({
    cancel_date: null,
    cancel_by: null,
} | {
    cancel_date: Date,
    cancel_by: Employer.Id,
})

export type LocalBook<R> = {
    add: (roomId: BedRoom.Id, data: R, description?: string) => Promise<TypeWithTrace<R>>,
    update: (id: number, data: Partial<TypeWithTrace<R>>) => Promise<TypeWithTrace<R>>,
    cancel: (id: number) => Promise<TypeWithTrace<R>>,

    list: TypeWithTrace<R>[],
    getId: (id: Id) => TypeWithTrace<R> | null,
    read: () => Promise<R[] | null>,
    getRoomId: (roomId: BedRoom.Id, and?: (data: TypeWithTrace<R>) => boolean) => TypeWithTrace<R> | null,
    getRooms: (roomId: BedRoom.Id) => TypeWithTrace<R>[],
    getToday: () => TypeWithTrace<R>[];
}

export function useLocalData<R extends Object>(
    tableId: TableId, others?: SupabaseObject,
): LocalBook<R> {
    const { isAuth } = useAuth();
    const mySupabase = useSupabase<TypeWithTrace<R>>(tableId, others ?? {});
    let { datas } = mySupabase;
    datas = datas.filter(data => !data.cancel_date)
        .sort((a, b) => a.created_date.getTime() - b.created_date.getTime());

    const getRoomId = React.useCallback((
        roomId: BedRoom.Id,
        and: (data: TypeWithTrace<R>) => boolean = () => true,
    ) => {
        return datas.find(data =>
            data.room_id === roomId &&
            and(data) ) ?? null;
    }, [datas]);

    const getRooms = React.useCallback((
        roomId: BedRoom.Id,
    ) => {
        return datas.filter(data =>
            data.room_id === roomId);
    }, [datas]);

    const getToday = React.useCallback(() => {
        const today = new Date();
        return datas.filter(elem =>
            elem.created_date.getDate() === today.getDate());
    }, [datas]);


    const add = React.useCallback(async (
        roomId: BedRoom.Id,
        data: R,
        description?: string,
    ) => {
        const res = {
            room_id: roomId,
            created_by: isAuth().id,
            created_date: new Date(),
            cancel_date: null,
            cancel_by: null,
            description, ...data,
        } as Omit<TypeWithTrace<R>, 'id'>
        console.log("res", res);
        return await mySupabase.add(res);
    }, [isAuth, mySupabase.add]);

    const cancel = React.useCallback(async (
        id: Id,
    ) => {
        return await mySupabase.update(id, {
            cancel_date: new Date(),
            cancel_by: isAuth().id,
        } as Partial<TypeWithTrace<R>>);
    }, [isAuth, mySupabase.update]);


    return {
        list: datas, add, cancel,
        getRoomId, getRooms, getToday,
        getId: mySupabase.getId,
        read: mySupabase.read,
        update: mySupabase.update,
    };
}

