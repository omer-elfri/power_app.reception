'use client'

import React from "react";
import { twMerge } from "tailwind-merge";
import { useSharedRoom } from '.';
import { useDataContext } from "../../hooks";

import { formatPrice, getString } from "../../tools";
import { getFrenchDate } from "../../tools/date";
import BedRoom from "../../types/bedroom";

import { AsideDiv } from "../../components/AsideDiv";
import Caster from "../../components/Caster";
import { FaPaypal } from "react-icons/fa";
import { MoveType } from "../../types/types";

export type ListItem = {
    date: Date,
    article: React.ReactNode,
    quantity: number,
    amount: number,
    total: number,
};

export default function FacturationBox({ className }: {
    className?: string,
}) {
    const bedRoom = useSharedRoom();
    const { restaurant_book } = useDataContext();
    const gridStyle = "grid grid-cols-[40px_1fr_30px_55px_45px] items-center gap-x-1 [&>*]bg-red-400";

    const list: ListItem[] = React.useMemo(() => {
        const hebInvoices = calculateInvoice(bedRoom);

        if (!bedRoom.check_in) return [];

        return [
            ...hebInvoices
                .map((invoice): ListItem => ({
                    date: invoice.from,
                    article: <p>
                        <span className="text-[9px]">CHAMBRE - </span>
                        <span className="text-black text-[11px]">
                            { invoice.roomIds.join(', ') }
                        </span>
                    </p>,
                    quantity: invoice.quantity,
                    amount: invoice.amount,
                    total: invoice.total,
                })),
            ...bedRoom.check_in?.restaurant.map((resto): ListItem => ({
                    date: resto.created_at,
                    article: <p className="text-gray-900">{resto.article}</p>,
                    quantity: resto.quantity,
                    amount: resto.price,
                    total: resto.price * resto.quantity,
                }) ),
        ];
    }, [bedRoom, restaurant_book]);

    return (
        <AsideDiv title="Facturation" no_bar
            icon={<FaPaypal size={15} className="text-red-800" />}
            right={<Caster value={['RESTAURANT']} className="text-red-800" />}
            className={twMerge("pb-1", className)} subClassName="gap-0"
            bottom={<Summary invoices={list} />}
        >
            <div className={twMerge("py-1 text-center px-2 text-[11px] text-center text-gray-600 !border-y-1 \
                border-gray-400/50 last:border-0 text-gray-800", gridStyle)}>
                <span>Date</span>
                <span>Article</span>
                <span>Qté</span>
                <span>Prix U.</span>
                <span>Total</span>
            </div>

            { list.sort((a, b) => a.date.getTime() - b.date.getTime())
                .map((item, id) => (
                    <div key={id} className={twMerge("px-2 py-[5px] text-[11px] text-gray-600 border-b-1 \
                        border-gray-400/50 last:border-0 text-center", gridStyle)}>
                        <p className="">{getFrenchDate(item.date).slice(0,6)}</p>
                        <div className="text-left ml-3 uppercase text-[9px] mt-[2px]">{item.article}</div>
                        <p className={item.quantity === 0 ? "" : "text-gray-900"}>{getString(item.quantity)}</p>
                        <p className="">{formatPrice(item.amount)}</p>
                        <p className={ item.total === 0 ? "" : "text-gray-900 text-[12px]"}>{formatPrice(item.total)}</p>
                    </div>
                ))
            }
        </AsideDiv>
    );
}

function Summary({ invoices, className }: {
    invoices: ListItem[],
    className?: string,
}) {
    const totalPrice = invoices.reduce(
        (res, elem) => res + elem.total, 0);

    const Bottom = React.useCallback(({ title, value, className, valueClassName }: {
        title: string,
        value: number,
        className?: string,
        valueClassName?: string,
    }) => {
        return (
            <div className={twMerge('flex flex-row justify-between items-end text-[12px] \
                text-right border-t-1 border-gray-300/80 py-1 pl-1 text-gray-600', className)}>
                <p className="text-[11px] text-gray-800">{title}</p>
                <p className="">
                    <span className={twMerge('text-[11px]', valueClassName)}>{formatPrice(value)}</span>{' '}
                    <span className='text-[9px]'>FCFA</span>
                </p>
            </div>
        );
    }, []);

    return (
        <div className={twMerge("", className)}>
            <Bottom title='TOTAL TTC' value={totalPrice}
                valueClassName="text-[14px] text-black" />
        </div>
    );
}


















function calculateInvoice(room: BedRoom.Type) {
    if (!room.check_in) return [];
    const invoices = calculateInvoice2(room.check_in.history);
    const lastInvoice = invoices.last();
    if (!lastInvoice) return [];

    for (const invoice of invoices) {
        invoice.quantity = (
            invoice.to!.getTime() - invoice.from.getTime()
        ) / (24*60*60*1000);
        invoice.total = invoice.amount * invoice.quantity;
    }

    const now = new Date();
    const mid_price = room.category.mid_price ?? 0;
    if (now.getHours() >= 15 && now.getHours() < 18 ) {
        lastInvoice.quantity += .5;
        lastInvoice.total += mid_price;
    }
    return invoices;
}

type InvoiceType2 = {
    date: Date, from: Date, to?: Date, roomIds: BedRoom.Id[],
    amount: number, quantity: number, total: number,
}

function calculateInvoice2(actions: MoveType[]) {
    const res: InvoiceType2[] = [];
    let amount: number | null = null;
    let roomId: BedRoom.Id | null = null;

    [...actions]
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .map((action, i) => {
            const from = new Date(action.date);
            if (from.getHours() < 6 && i === 0)
                from.setDate(from.getDate()-1);
            if (from.getHours() > 18 && i > 0)
                from.setDate(from.getDate()+1);
            from.setHours(13, 0, 0, 0);
            return { ...action, from };
        })
        .forEach(action => {
            if ('price' in action) amount = action.price;
            if ('room_id' in action) roomId = action.room_id;
            if (roomId === null || amount === null)
                throw Error("Le prix ou la chambre n'est pas connue !");

            const lastRes = res.last();
            if (lastRes) lastRes.to = action.from;

            if (lastRes &&
                lastRes.amount === amount &&
                lastRes.roomIds[0] === roomId) {
                if (!lastRes.roomIds.includes(roomId))
                    lastRes.roomIds.push(roomId);
            } else {
                res.push({
                    date: action.date,
                    from: action.from,
                    roomIds: [roomId],
                    amount, quantity: 0, total: 0,
                });
            }
        });

    const lastRes = res.last();
    if (lastRes) lastRes.to = (() => {
        const date = new Date();
        if (date.getHours() > 18)
            date.setDate(date.getDate()+1);
        date.setHours(13, 0, 0, 0);
        return date;
    })();

    return res;
}

