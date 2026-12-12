import { FilterOption } from "../popups/items/bedroom";
import BedRoom from "./bedroom";

export type State<T> = React.Dispatch<React.SetStateAction<T>>;

export type Map<T, K extends PropertyKey=Id> = Record<K, T>;

export type TypeWithId<T = Object> = T & { id: number | string };

export type Id = number;

export type Sex = 'Mr' | 'Mme';

export type PriorityId = 'low' | 'medium' | 'high';

export type StatusId = 'powered' | 'guest' | 'coming' | 'cleaning' | 'issue' | 'restaurant' | 'sold' | 'free' | 'obsolet';


export const colors: {[k in StatusId]: string} = {
    powered: '#cf0037',
    guest: '#074507',
    sold: '#407236',
    free: '#5b6c58',
    coming: '#85458f',
    restaurant: '#00635b',
    cleaning: '#006a9c',
    issue: '#6a7585',
    obsolet: '#c9b823',
} as const;

export type PopupType =
    [ 'BEDROOM', (FilterOption | null)? ] |
    [ 'CLEANING' ] |
    [ 'RESERVATION', Id? ] |
    [ 'RESTAURANT' ] |

    [ 'ROOM', BedRoom.Id ] |
    [ 'MOVE_ROOM', BedRoom.Id ] |
    [ 'CHECK_IN', BedRoom.Id ] |
    [ 'USER' ] |
    [ 'CHANGE_PASS'] |
    [ 'VALLET', BedRoom.Id ] ;


export const tableIds = [
    'employer_table',
    'bedroom_table', 'bedroom_ctg_table', 'issue_book',
    'check_book', 'customer_list', 'restaurant_book',
    'cleaning_book',
    'reservation_book',
] as const;

export type TableId = typeof tableIds[number];

