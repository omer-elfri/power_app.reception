'use client'

import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../../hooks/useAnalysis";
import { useVisual } from "../../../hooks/useVisual";
import BedRoom from "../../../types/bedroom";

import MyButton from "../../../components/MyButton";
import { FaExchangeAlt } from "react-icons/fa";

export default function CheckMove({ room:bedRoom, className }: {
    room: BedRoom.Type,
    className?: string,
}) {
    const { addPopup } = useVisual();
    const { analysis } = useAnalysis();

    return (
        <div className={twMerge("flex flex-row items-center gap-2 bg-white/60 px-3 py-3 font-bold rounded shadow-md w-full", className)}>

            <FaExchangeAlt size={13} />
            <label className="flex-1">Changer de CH</label>

            <MyButton onClick={() => addPopup(['MOVE_ROOM', bedRoom.id])}
                disabled={bedRoom.customer && analysis.free.length === 0 || !bedRoom.customer && analysis.solded.length === 0}
                className="!py-1 bg-yellow-700/10 text-yellow-700 border-1 border-yellow-700 self-end !text-[10px]"
            >Déplacer</MyButton>

        </div>
    );
}
