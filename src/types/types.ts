import { Id, PriorityId, Sex } from '.';
import { TypeWithTrace } from '../hooks/useBook';
import BedRoom from './bedroom';
import Employer from './employer';


export type IssueType = {
    priority: PriorityId,
    message: string,
}


export type CleanType = {
    valet_id: Employer.Id,

    start?: Date,
    done?: Date,
    valet?: Employer.Type,
}


export type CustomerType = {
    name: string,
    actions: CheckInType[],

    sexe?: Sex,
    tel?: number,
    town?: string,
    reason?: string,
    end?: Date,
    enterprise?: string,
    ifu?: number,
}
export type CheckInType = {
    date: Date,
    room_id: BedRoom.Id,
} & ({
    status: 'CHECK_IN',
    price: number,
    datas: { customer: Omit<CustomerType, 'actions'> },
} | {
    status: 'CHECK_UPDATE',
    datas: Partial<CustomerType>,
} | {
    status: 'CHECK_MOVE',
    price: number,
    fromRoomId: BedRoom.Id,
    description?: string,
} | {
    status: 'CHECK_OUT',
    datas?: never,
})


export type ReservationType = {
    name: string,
    start_date: Date,
    end_date: Date,
    description: string,
}


export type RestaurantType = {
    customer_id: Id,
    article: string,
    price: number,
    quantity: number,
    paid: boolean,

    customer?: TypeWithTrace<CustomerType>,
}

