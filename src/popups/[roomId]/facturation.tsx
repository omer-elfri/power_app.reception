'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";
import { formatPrice, getString } from "../../tools";

import { AsideDiv } from "../../components/AsideDiv";
import Caster from "../../components/Caster";
import { FaPaypal } from "react-icons/fa";
import { getFrenchDate } from "../../tools/date";
import { useBedRoom } from ".";

export type ListItem = {
    date: Date,
    article: React.ReactNode,
    quantity: number,
    amount: number,
    total: number,
    action?: React.ReactNode,
};

export default function FacturationTab({ className }: {
    className?: string,
}) {
    const bedRoom = useBedRoom();
    const { restaurant_book } = useDataContext();
    if (!bedRoom.customer) return;
    const customerRestos = restaurant_book.list.filter(resto =>
        resto.customer_id === bedRoom.customer?.id);
    const gridStyle = "grid grid-cols-[40px_1fr_55px_30px_55px] gap-x-1 items-center";
    // const invoices = calculateInvoice(bedRoom);

    const list: ListItem[] = [
        {
            date: bedRoom.customer.actions[0].date,
            article: "Hébergement",
            quantity: 0,
            amount: 0,
            total: 0,
        },
        ...customerRestos.map((resto): ListItem => ({
            date: resto.created_date,
            article: resto.article,
            quantity: resto.quantity,
            amount: resto.price,
            total: resto.price * resto.quantity,
            action: <span className="text-[11px] uppercase">{resto.paid ? "payé" : "impayé"}</span>,
        })),
    ];
    const totalPrice = list.reduce((res, elem) => res + elem.total, 0);

    return (
        <AsideDiv title="Facturation" no_bar
            icon={<FaPaypal size={15} className="text-red-800" />}
            right={<Caster value={['RESTAURANT']} className="text-red-800" />}
            className={twMerge("", className)} subClassName="gap-0"
            bottom={
                <div className='flex flex-row justify-between text-[12px] \
                    text-right border-t-1 border-gray-300/60 pt-2 pl-1'>
                    <p>Total</p>
                    <p> <span className='text-[15px]'>{formatPrice(totalPrice) || 0}</span>{' '}
                        <span className='text-[9px]'>FCFA</span>
                    </p>
                </div>
            } >
            <div className={twMerge("py-1 text-center px-2 text-[11px] text-center text-gray-600 !border-y-1 \
                border-gray-400/50 last:border-0 text-gray-800", gridStyle)}>
                <span>Date</span>
                {/* <span>Heure</span> */}
                <span>Article</span>
                <span>Prix U.</span>
                <span>Qté</span>
                <span>Total</span>
            </div>

            { list.map((item, id) => (
                <div key={id} className={twMerge("px-2 py-[5px] text-[11px] text-gray-600 border-b-1 \
                    border-gray-400/50 last:border-0 text-center", gridStyle)}>
                    <p className="">{getFrenchDate(item.date).slice(0,6)}</p>
                    {/* <p className="">{getHour(item.date)}</p> */}
                    <p className="">{item.article}</p>
                    <p className="">{formatPrice(item.amount)}</p>
                    <p className="">{getString(item.quantity)}</p>
                    <p className="text-gray-800 text-[12px] text-end">{formatPrice(item.total)}</p>
                </div>
            )) }
        </AsideDiv>
    );
}


















// type InvoiceAccommodation = {
//     room_id: BedRoom.Id;
//     from: Date;
//     to: Date;
//     quantity: number;
//     amount: number;
//     total: number;
// };

// const invoices: InvoiceAccommodation[] = [];

// function calculateInvoice(room: BedRoom.Type) {
//     if (!room.customer) return [];
//     const sorted = [...room.customer.actions]
//         .sort( (a, b) => a.date.getTime() - b.date.getTime() );
//     const mid_price = room.category.mid_price ?? 0;
//     let lastAction: CheckInType | null = null;
//     let amount = 0;

//     for (const action of sorted) {
//         if (lastAction) {
//             const from = lastAction.date;
//             const to = action.date;
//             closeStay(lastAction.room_id, from, to, amount);
//         }
//         if (action.status === 'CHECK_IN' ||
//             action.status === 'CHECK_MOVE')
//             amount = action.price;
//         lastAction = action;
//     }
//     if (lastAction && lastAction.status !== 'CHECK_OUT')
//         closeStay(lastAction.room_id, lastAction.date, new Date(), amount);
//     checkMidJourney(mid_price);
//     return invoices;
// }

// const add = (data: InvoiceAccommodation) => {
//     const last = invoices[invoices.length - 1];

//     if (last?.to.getTime() === data.to.getTime()) {
//         if (data.from.getHours() < 6) {
//             last.room_id = data.room_id;
//             last.amount = data.amount;
//         } else {
//             invoices.push(data);
//         }
//         // last.quantity = data.quantity;
//     } else if (last &&
//         last.room_id === data.room_id &&
//         last.amount === data.amount &&
//         last.to.getTime() === data.from.getTime()
//     ) {
//         last.to = data.to;
//         last.quantity = data.quantity;
//     } else {
//         invoices.push(data);
//     }
//     return invoices[invoices.length - 1];
// };

// const closeStay = (roomId: BedRoom.Id, start: Date, end: Date, amount: number, ) => {
//     const from = new Date(start); from.setHours(13, 0, 0, 0);
//     const fromHour = from.getHours() + from.getMinutes() / 60;
//     if (fromHour < 6) from.setDate(from.getDate() - 1);

//     const to = new Date(end); to.setHours(13, 0, 0, 0);
//     const toHour = to.getHours() + to.getMinutes() / 60;
//     if (toHour > 18) to.setDate(to.getDate() + 1);

//     const quantity = (to.getTime() - from.getTime()) / (24*60*60*1000);
//     add({
//         room_id: roomId, from: start, to: end,
//         quantity, amount, total: amount * quantity,
//     });
// };
// const checkMidJourney = (mid_price: number) => {
//     const end = new Date();
//     const endHour = end.getHours() + end.getMinutes() / 60;

//     if (endHour > 15 && endHour < 18) {
//         const last = invoices[invoices.length - 1];
//         last.quantity += .5;
//         last.total += mid_price;
//     }
// };
