import { twMerge } from "tailwind-merge";
import BedRoom from "../../../types/bedroom";

import RoomStatus from "../../../components/RoomStatus";
import IssueIcon from "../../../components/IssueIcon";
import { HiLightningBolt } from "react-icons/hi";
import { useVisual } from "../../../hooks/useVisual";

export default function RoomLine({ room:bedRoom, className }: {
    room: BedRoom.Type,
    className?: string,
}) {
    const { addPopup } = useVisual();

    return (
        <div key={bedRoom.id} onClick={() => addPopup(['ROOM', bedRoom.id])}
            className={twMerge("cursor-pointer hover:bg-blue-200/20 text-[11px] font-bold py-2 \
            animate-1 transition-transform duration-500 ease-in-out", className)}>

            <div>
                <span className="text-[14px]">{bedRoom.id}</span>
            </div>

            <div className="text-gray-500">
                { bedRoom.category.name }
            </div>

            <div className="flex flex-row justify-center gap-2 items-center flex-wrap">
                <HiLightningBolt size={14} className={bedRoom.power ? "text-red-600" : "text-gray-400/80"} />
                { bedRoom.issues.map(issue => (
                    <IssueIcon priority={issue.priority} size={12} />
                )) }
            </div>

            <div className="text-center uppercase text-[13px]">
                { bedRoom.check_in?.customer.name }
            </div>

            <div className="flex flex-row justify-center">
                <RoomStatus room={bedRoom} />
            </div>

        </div>
    );
}
