import { CleanType, CustomerType, IssueType, ReservationType, RestaurantType } from "./types";
import { TypeWithTrace } from "../hooks/useBook";
import { ConfigType } from "../hooks/useConfig";

export const stages = [ "Rez de chaussée", "Étage 1", "Étage 2", "Étage 3", "Étage 4", "Étage 5", ] as const;

namespace BedRoom {
    export type Id = string;

    export type StageId = typeof stages[number];

    export type Map = {[k in Id]: BedRoom.Type};

    export namespace Category {
        export type Id = string;

        export type Type = {
            id: BedRoom.Category.Id,
            name: string,
            price: number,
            mid_price: number | null,
            option: 'VENT' | 'CLIM',
        };
    }

    export type RoomData = {
        id: BedRoom.Id,
        name: string,
        category_id: BedRoom.Category.Id,
        stage: BedRoom.StageId,
        issues: IssueType[],
        description?: string,
    }

    export type Type = RoomData & {
        connected: boolean,
        power: boolean | null,
        category: ConfigType<BedRoom.Category.Type>,

        cleaning: TypeWithTrace<CleanType> | null,
        lastClean: TypeWithTrace<CleanType> | null,
        clean: TypeWithTrace<CleanType> | null,

        customer: TypeWithTrace<CustomerType> & {
            restaurant: TypeWithTrace<RestaurantType>[],
        } | null,
        booked: TypeWithTrace<ReservationType> | null,
    }

}

export default BedRoom;

