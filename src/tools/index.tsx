import { TypeWithId } from "../types";
import BedRoom from "../types/bedroom";

export function formatPrice(price: number) {
    let res = "";
    for (let tmp = Math.ceil(price); tmp > 0; tmp = Math.trunc(tmp/1000)) {
        const a = tmp % 1000;
        const aStr = (a === 0) ? "000" : a.toString();
        res = (res === "") ? aStr : aStr + "." + res;
    }
    return res === '' ? "0.0" : res;
}

export function getString(nb: number): string {
    if (nb % 1 == 0 && nb < 10)
        return `0${nb}`;
    return String(nb);
}


export function normalizeSearch(value: string) {
    return value
        .toLocaleLowerCase('fr')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .replace(/\s+/g, ' ');
}

export async function wait(time: number) {
    await new Promise(resolve => setTimeout(resolve, time));
}

export function f<
    T extends TypeWithId,
    R extends TypeWithId
>(list: T[], handler: (room: T) => R[])
{
    return [ ...new Map( list
        .map(handler)
        .flatMap(data => data)
        .map(data => [data.id, data])
    ).values() ];
}




declare global {
    interface Array<T> {
        last(): T | null;
        getId(id: number | string): T | null;
        getRoomId(roomId: BedRoom.Id,
            handler?: (item: T) => boolean
        ): T | null;
        getRoomIds(roomId: BedRoom.Id,
            handler?: (item: T) => boolean
        ): T[];
        updateId(id: number | string, data: Partial<T>): T[];
    }
}

Array.prototype.last = function <T>(): T | null {
    const tab = [...this] as T[];
    if (tab.length === 0) return null;
    return tab[tab.length-1];
};

Array.prototype.getId = function <T extends { id: number | string }>(
    id: number | string
): T | null {
    const tab = [...this] as T[];
    return tab.find(item => item.id === id) ?? null;
};

Array.prototype.getRoomId = function <T extends {room_id: BedRoom.Id}>(
    roomId: BedRoom.Id,
    handler: (item: T) => boolean = () => true,
): T | null {
    const tab = [...this] as T[];
    return tab.find(item => item.room_id === roomId && handler(item)) ?? null;
};

Array.prototype.getRoomIds = function <T extends { room_id: BedRoom.Id }>(
    roomId: BedRoom.Id,
    handler: (item: T) => boolean = () => true,
): T[] {
    const tab = [...this] as T[];
    return tab.filter(item => item.room_id === roomId && handler(item)) ?? null;
};

Array.prototype.updateId = function <T extends { id: number | string }>(
    id: number | string, updatedDatas: Partial<T>
): T[] {
    const tab = [...this] as T[];
    const res = tab.filter(item => (item.id === id) ?
        { ...item, ...updatedDatas } : item);
    return res ?? null;
};

