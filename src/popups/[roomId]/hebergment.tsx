'use client'

import { twMerge } from "tailwind-merge";
import { colors } from "../../types";
import { formatPrice } from "../../tools";
import { getFrenchDate, getHour } from "../../tools/date";

import { AsideDiv } from "../../components/AsideDiv";
import Caster from "../../components/Caster";
import { MdBedtime } from "react-icons/md";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import { IoArrowUpOutline } from "react-icons/io5";
import { useBedRoom } from ".";
import { CheckInType } from "../../types/types";
import BedRoom from "../../types/bedroom";

const status = {
    'CHECK_IN': {
        icon: <FiArrowUpRight className="text-green-800" />,
        value: "Arrivée",
    },
    'CHECK_MOVE': {
        icon: <IoArrowUpOutline className="text-blue-800" />,
        value: "Déplacée",
    },
    'CHECK_UPDATE': {
        icon: <FiArrowUpRight className="text-purple-800" />,
        value: "Mis à jour",
    },
    'CHECK_OUT': {
        icon: <FiArrowDownRight className="text-red-800" />,
        value: "Départ",
    },
}

export default function HebergmentBox({ className }: {
    actions?: CheckInType[],
    className?: string,
}) {
    const bedRoom = useBedRoom();
    const actions = [...(bedRoom.customer?.actions ?? [])]
        .sort( (a, b) => a.date.getTime() - b.date.getTime() );
    const gridStyle = "grid grid-cols-[50px_40px_40px_15px_1fr_70px] items-center gap-x-1 \
        text-center px-2 py-[5px] text-[11px] text-gray-600 border-gray-400/50";
    let roomId: BedRoom.Id | null = null;

    return (
        <AsideDiv title="Historique Hébergement" no_bar
            icon={<MdBedtime size={15} className="text-gray-500/50" />}
            right={<Caster color={colors.restaurant} value={['BEDROOM']} />}
            className={twMerge("", className)} subClassName="gap-0">

            <div className={twMerge(gridStyle, "py-1 !border-y-1 text-gray-800")}>
                <span>Date</span>
                <span>Heure</span>
                <span>CH</span>
                <span />
                <span className="text-left">Sens</span>
                <span>Prix U.</span>
            </div>

            { actions.map((action, id) => (
                <div key={id} className={twMerge(gridStyle, "border-b-1 last:border-0")}>
                    <p className="">{getFrenchDate(action.date).slice(0,6)}</p>
                    <p className="">{getHour(action.date)}</p>
                    <p className="text-black">{(roomId = ('room_id' in action) ? action.room_id : roomId)}</p>
                    <div className="text-[12px]">{status[action.status].icon}</div>
                    <div className="text-[10px] text-left">{status[action.status].value}</div>
                    <p className="text-black">
                        { action.status == 'CHECK_IN' || action.status == 'CHECK_MOVE'
                            ? formatPrice(action.price) : '...' }
                    </p>
                </div>
            )) }
        </AsideDiv>
    );
}

