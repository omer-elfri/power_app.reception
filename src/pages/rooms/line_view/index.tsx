import { twMerge } from "tailwind-merge";

import { useDataContext } from "../../../hooks";
import { useVisual } from "../../../hooks/useVisual";
import { useAnalysis } from "../../../hooks/useAnalysis";

import { formatPrice } from "../../../tools";
import { getHour } from "../../../tools/date";
import { CheckType, MoveType, TypeWithTrace } from "../../../types/types";
import BedRoom from "../../../types/bedroom";

type Y = TypeWithTrace<CheckType> & {
    reduce: number,
    price: number,
};

type R = BedRoom.Type & {
    c: Y | null
}

export default function LineView({ rooms, className }: {
    rooms: BedRoom.Type[],
    className?: string,
}) {
    const { addPopup } = useVisual();
    const { bedRooms } = useAnalysis();
    const { check_book } = useDataContext();
    const colStyle = "border-1 border-gray-500 px-2 py-1"
        .split(' ').map(s => `[&_th,&_td]:${s}`).join(' ');

    const getPrice = (histories: MoveType[]) => {
        return [...histories]
            .sort((a, b) => a.date.getTime() - b.date.getTime())
            .reduce((res, action) => ('price' in action) ? action.price : res, 0);
    }

    const today = new Date();
    if (today.getHours() < 6)
        today.setDate(today.getDate() - 1);
    today.setHours(15, 0, 0, 0);
    
    const todayGoneCustomers: Y[] = check_book.list
        .filter(check => !check.out_at ||
            check.out_at.getTime() > today.getTime())
        .map(check => {
            const room = bedRooms[check.room_id];
            const price = getPrice(check.history);
            const normalPrice = room.category.price;
            return ({ ...check,
                reduce: (normalPrice > price) ?
                    normalPrice - price : 0,
                price: Math.max(normalPrice, price),
            });
        });

    const customers: R[] = rooms.map(room => {
        const t = todayGoneCustomers
            .filter(c => c.room_id === room.id);
        if (t.length) return t
            .map<R>(c => ({ ...room, c, }));
        return [{ ...room, c: null, }];
    }).flatMap(room => room);

    if (customers[0]?.c) {
        const r = new Date();
        r.setDate(r.getDate()-1);
        customers[0].c.created_at = r;
    }

    const total = todayGoneCustomers.reduce((res1, elem) => res1 + elem.price, 0);
    const reduc = todayGoneCustomers.reduce((res1, elem) => res1 + elem.reduce, 0);

    return (
        <table className={twMerge("text-center text-[12px] [&_th,&_td]:py-40", colStyle, className)}>

            <thead className="uppercase">
                <tr>
                    <th className="">CH</th>
                    <th>Heure</th>
                    <th>Nom et prénoms</th>
                    <th>Desc</th>
                    <th>Remise</th>
                    <th>Montant</th>
                </tr>
            </thead>

            <tbody className="">
                { customers.map((room, n) => (
                    <tr key={n} className="font-bold">
                        <td>
                            <span onClick={() => addPopup(['ROOM', room.id])}
                                className="a">{room.id}
                            </span>
                        </td>
                        { room.c ? <>
                            { (room.c.created_at.getDate() === new Date().getDate())
                                ? <td>{getHour(room.c.created_at)}</td>
                                : <td>{getHour(room.c.created_at)}</td> }
                            <td className="text-[13px]">{room.c.customer.name}</td>
                            <td>{room.c.description}</td>
                            <td>{formatPrice(room.c.reduce)}</td>
                            <td className="text-[13px]">{formatPrice(room.c.price)}</td>
                        </> : <><td/><td/><td/><td/><td/></> }
                    </tr>
                )) }
            </tbody>

            <tfoot className="font-bold">
                <tr><td colSpan={6}>
                    <div className="flex justify-between">
                        <span>Total</span>
                        <span className="text-[13px] text-gray-800">{total}</span>
                    </div>
                </td></tr>
                <tr><td colSpan={6}>
                    <div className="flex justify-between">
                        <span>Remise</span>
                        <span className="text-[12px] text-gray-700">{reduc}</span>
                    </div>
                </td></tr>
                <tr><td colSpan={6}>
                    <div className="flex justify-between">
                        <span>À Payer</span>
                        <span className="text-[14px] text-black">{ total - reduc }</span>
                    </div>
                </td></tr>

            </tfoot>
        </table>
    );
}
