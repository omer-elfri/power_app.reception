import { Id, PriorityId, Sex } from '.';
import BedRoom from './bedroom';
import Employer from './employer';

export type TypeWithTrace<T=Object> = T & {
    id: Id,
    room_id: BedRoom.Id,
    created_by: Employer.Id,
    created_at: Date,
    description?: string,
    closed_by?: Employer.Id | null,
    canceled_at?: Date | null,
}

export type Person = {
    sexe: Sex,
    name: string,
    
    tel?: string | null,
    town?: string | null,
}

export type CustomerType = Person & {
    id: Id,
    created_by: Employer.Id,
    created_at: Date,
    description?: string | null,
}

export type MoveType = {
    room_id: BedRoom.Id,
    customer_id: Id,
    date: Date,
    description?: string,
} & ({
    status: 'CHECK_IN',
    price: number,
} | {
    status: 'CHECK_MOVE',
    from_room_id: BedRoom.Id,
    price: number,
})



export type CleanType = {
    valet_id: Employer.Id,
    start_at: Date | null,
    done_at: Date | null,

    valet: Employer.Type,
}

export type CheckType = {
    customer_id: Id,
    in_at: Date,
    out_at: Date | null,
    history: MoveType[],
    price: number,
    reason: string | null,

    customer: TypeWithTrace<CustomerType>,
    restaurant: TypeWithTrace<RestaurantType>[],
}

export type ReservationType = {
    customer_id: Id,
    in_at: Date,
    out_at: Date,
    price?: number,

    customer: TypeWithTrace<CustomerType>,
}

export type RestaurantType = {
    check_id: Id,
    customer_id: Id,
    article: string,
    price: number,
    quantity: number,
    paid: boolean,

    check: TypeWithTrace<CheckType>,
    customer: TypeWithTrace<CustomerType>,
}

export type IssueType = {
    priority: PriorityId,
    message: string,
}
