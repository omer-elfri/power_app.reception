'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";
import { formatPrice, getString } from "../../tools";

import { AsideDiv } from "../../components/AsideDiv";
import Caster from "../../components/Caster";
import { FaPaypal } from "react-icons/fa";
import { getFrenchDate } from "../../tools/date";
import { useBedRoom } from ".";
import BedRoom from "../../types/bedroom";
import { CheckInType } from "../../types/types";
import React from "react";

export type ListItem = {
    tag: 'heb' | 'resto',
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
    const gridStyle = "grid grid-cols-[40px_1fr_30px_55px_45px] gap-x-1 items-center [&>*]bg-red-400";

    const list: ListItem[] = React.useMemo(() => {
        return [
            ...calculateInvoice(bedRoom)
                .map((invoice): ListItem => ({
                    tag: 'heb',
                    date: invoice.from,
                    article: <p>
                        <span className="text-[9px]">CH - </span>
                        <span className="text-black text-[11px]">
                            { invoice.roomIds.join(', ') }
                        </span>
                    </p>,
                    quantity: invoice.quantity,
                    amount: invoice.amount,
                    total: invoice.total,
                })),
            ...restaurant_book.list
                .filter(resto => resto.customer_id === bedRoom.customer?.id)
                .map((resto): ListItem => ({
                    tag: 'resto',
                    date: resto.created_date,
                    article: <p className="text-gray-900">{resto.article}</p>,
                    quantity: resto.quantity,
                    amount: resto.price,
                    total: resto.price * resto.quantity,
                    action: <span className="text-[11px] uppercase">
                        { resto.paid ? "payé" : "impayé" }
                    </span>,
                }) ),
        ];
    }, [bedRoom, restaurant_book.list]);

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
                        <div className="text-left ml-3 uppercase text-[10px]">{item.article}</div>
                        <p className="text-gray-900">{getString(item.quantity)}</p>
                        <p className="">{formatPrice(item.amount)}</p>
                        <p className="text-gray-900 text-[12px]">{formatPrice(item.total)}</p>
                    </div>
                )) }
        </AsideDiv>
    );
}

function Summary({ invoices, className }: {
    invoices: ListItem[],
    className?: string,
}) {
    const tsn = invoices
        .filter(invoice => invoice.tag === 'heb')
        .reduce((res, invoice) => {
            const tax = invoice.amount < 20000 ? 500 :
                invoice.amount < 100000 ? 1500 : 2500;
            return res + tax * invoice.quantity;
        }, 0);
    const totalPrice = invoices.reduce(
        (res, elem) => res + elem.total, 0);
    const ht = (totalPrice - tsn) / 1.18;
    const tva = ht * .18;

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
            <Bottom title='TSN' value={tsn} />
            <Bottom title='TVA' value={tva} />
            <Bottom title='Total HT' value={ht} />
            <Bottom title='TOTAL TTC' value={totalPrice}
                valueClassName="text-[14px] text-black" />
        </div>
    );
}


















function calculateInvoice(room: BedRoom.Type) {
    if (!room.customer) return [];
    const invoices = calculateInvoice2(room.customer.actions);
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

function calculateInvoice2(actions: CheckInType[]) {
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
            console.log('action', action.status, amount, roomId)
            if (roomId === null || amount === null)
                throw Error("Le prix ou la chambre n'est pas connue !");

            const lastRes = res.last();
            if (lastRes) lastRes.to = action.from;

            if (lastRes && lastRes.amount === amount) {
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

    console.log("res", res)
    return res;
}

