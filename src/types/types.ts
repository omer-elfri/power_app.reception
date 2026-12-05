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
} & ({
    status: 'CHECK_IN',
    room_id: BedRoom.Id,
    price: number,
    datas: { customer: Omit<CustomerType, 'actions'> },
} | {
    status: 'CHECK_UPDATE',
    price: number,
    datas: Partial<CustomerType>,
} | {
    status: 'CHECK_MOVE',
    room_id: BedRoom.Id,
    fromRoomId: BedRoom.Id,
    price: number,
    description?: string,
} | {
    status: 'CHECK_OUT',
})


export type ReservationType = {
    name: string,
    start_date: Date,
    end_date: Date,
    description: string,
    sexe?: Sex,
    price?: number,
}


export type RestaurantType = {
    customer_id: Id,
    article: string,
    price: number,
    quantity: number,
    paid: boolean,

    customer?: TypeWithTrace<CustomerType>,
}

