import { CheckType, CleanType, IssueType, ReservationType, RestaurantType, TypeWithTrace } from "./types";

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
        category_id: BedRoom.Category.Id,
        stage: BedRoom.StageId,
        description?: string,
        disabled: boolean;

        category: BedRoom.Category.Type,
        last_clean: TypeWithTrace<CleanType> | null,
        last_check: TypeWithTrace<CheckType> | null,

        issues: TypeWithTrace<IssueType>[],
        cleans: TypeWithTrace<CleanType>[],
        checks: TypeWithTrace<CheckType>[],
        reservations: TypeWithTrace<ReservationType>[],
        restaurant: TypeWithTrace<RestaurantType>[],
    }

    export type Type = RoomData & {
        connected: boolean,
        power: boolean | null,

        clean: TypeWithTrace<CleanType> | null,
        cleaning: TypeWithTrace<CleanType> | null,
        check: TypeWithTrace<CheckType> | null,
        check_in: TypeWithTrace<CheckType> | null,
        booked: TypeWithTrace<ReservationType> | null,
    }

}

export default BedRoom;

