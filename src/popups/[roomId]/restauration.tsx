'use client'

import { twMerge } from "tailwind-merge";
import { useBedRoom } from ".";
import { useDataContext } from "../../hooks";
import { formatPrice, getString } from "../../tools";
import { getFrenchDateTime } from "../../tools/date";
import { colors } from "../../types";

import { AsideDiv } from "../../components/AsideDiv";
import Caster from "../../components/Caster";
import NoElem from "../../components/NoElem";
import { RiServiceBellFill } from "react-icons/ri";

export default function RestaurationBox({ className }: {
    className?: string,
}) {
    const bedRoom = useBedRoom();
    const { restaurant_book } = useDataContext();
    const customerRestos = restaurant_book.list.filter(resto => resto.customer_id === bedRoom.customer?.id);
    const totalPrice = customerRestos.reduce((res, resto) => res + resto.price * resto.quantity, 0);
    const gridStyle = "grid grid-cols-[40px_1fr_45px_30px_55px] gap-x-1 items-center";

    if (!bedRoom.customer) return null;

    return (
        <AsideDiv title="Restauration" no_bar
            icon={<RiServiceBellFill size={15} style={{ color: colors.restaurant }} />}
            right={<Caster color={colors.restaurant} value={['RESTAURANT']} />}
            className={twMerge("", className)} subClassName="gap-0"
            bottom={
                <div className='flex flex-row justify-between text-[12px] text-right border-t-1 border-gray-300/60 pt-2 pl-1'>
                    <p>Total</p>
                    <p> <span className='text-[15px]'>{formatPrice(totalPrice) || 0}</span>{' '}
                        <span className='text-[9px]'>FCFA</span>
                    </p>
                </div>
            } >
            <div className={twMerge("py-1 text-center px-2 text-[11px] text-center text-gray-600 !border-y-1 \
                border-gray-400/50 last:border-0 text-gray-800", gridStyle)}>
                <span>Date</span>
                <span>Article</span>
                <span>Prix U.</span>
                <span>Qté</span>
                <span>Total</span>
            </div>

            <NoElem Icon={RiServiceBellFill} text="Aucune restauration" list={customerRestos} className="gap-1 min-h-30">
                { customerRestos.map(resto => (
                    <div key={resto.id} className={twMerge("px-2 py-2 text-[11px] text-gray-600 border-b-1 border-gray-400/50 last:border-0 text-center", gridStyle)}>
                        <p className="">{getFrenchDateTime(resto.created_date)}</p>
                        <p className="pl-3 text-left">{resto.article}</p>
                        <p className="text-[12px]">{formatPrice(resto.price)}</p>
                        <p className="text-gray-800 text-[12px]">{getString(resto.quantity)}</p>
                        <p className="text-gray-800 text-[12px] text-end">
                            { formatPrice(resto.price * resto.quantity) }
                        </p>
                    </div>
                )) }
            </NoElem>

        </AsideDiv>
    );
}

