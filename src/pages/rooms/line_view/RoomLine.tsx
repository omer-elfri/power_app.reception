import { twMerge } from "tailwind-merge";
import BedRoom from "../../../types/bedroom";

import { CleaningState, CustomerState } from "../../../components/RoomStatus";
import IssueIcon from "../../../components/IssueIcon";
import { HiLightningBolt } from "react-icons/hi";

export default function RoomLine({ room:bedRoom, className }: {
    room: BedRoom.Type,
    className?: string,
}) {
    return (
        <div className={twMerge("relative text-[11px] font-bold [&>div]:bg-red-40",
            className, bedRoom.customer ? "shadow-b" : "opacity-50")} >

            <div className="flex flex-col">
                <span className="text-[14px]">{bedRoom.id}</span>
            </div>

            <div>{bedRoom.category.name}</div>

            <div className={twMerge("flex flex-row justify-center gap-2", bedRoom.power ? "text-black" : "text-gray-400")}>
                <HiLightningBolt size={14} className={bedRoom.power ? "text-red-600" : ""} />
                {/* <span className="">{bedRoom.power ? "Allumée" : "Éteinte"}</span> */}
            </div>

            <div className="flex flex-row justify-center">
                { bedRoom.clean?.valet?.name }
            </div>

            <div className="flex flex-row justify-center">
                <CleaningState room={bedRoom} />
            </div>

            <div className="flex flex-row justify-center">
                { ( bedRoom.customer?.name ?? bedRoom.booked?.name ?? "" ).toUpperCase() }
            </div>

            <div className="flex flex-row justify-center">
                <CustomerState room={bedRoom} />
            </div>

            <div className="flex flex-row flex-wrap gap-1 justify-end">
                { bedRoom.issues.map(issue => (
                    <IssueIcon priority={issue.priority} size={15} />
                )) }
            </div>

        </div>
    );
}
