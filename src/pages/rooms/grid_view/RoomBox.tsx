import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../../hooks/useAnalysis";
import BedRoom from "../../../types/bedroom";
import { colors } from "../../../types";

import IssueIcon from "../../../components/IssueIcon";
import { HiLightningBolt } from "react-icons/hi";

export default function RoomBox({ room:bedRoom, onClick, className }: {
    room: BedRoom.Type,
    onClick?: () => void,
    className?: string,
}) {
    const { isObsolet } = useAnalysis();

    const res = (
        bedRoom.cleaning ? {
            text: bedRoom.cleaning?.valet?.name ?? "...",
            color: colors.cleaning,
        }
        : isObsolet(bedRoom.id) ? {
            text: "Sale",
            color: "",
        } : {
            text: "Propre",
            color: "",
        }
    );
    const res2 = (
        bedRoom.check_in ? {
            text: bedRoom.check_in?.customer.name ?? "...",
            color: colors.sold,
        } : 
        bedRoom.booked ? {
            text: bedRoom.booked.customer.name ?? "...",
            color: "",
        } : {
            text: "Disponible",
            color: "",
        }
    );

    return (
        <div className={twMerge("flex flex-col gap-x-2 gap-y-2 bg-white p-2 \
            rounded-md relative border-1 border-gray-400", className)} onClick={onClick}>

            <div className="flex flex-row gap-2">
                <h2 className="flex-1 font-bold text-[15px]">{bedRoom.id}</h2>

                <HiLightningBolt size={15} className={bedRoom.power ? "text-red-600" : "text-gray-400/60"} />

                { bedRoom.issues.map(issue => (
                    <IssueIcon priority={issue.priority} size={15} />
                )) }
            </div>

            <RoundedBull color={res.color} text={res.text} className="uppercase" />
            <RoundedBull color={res2.color} text={res2.text} className="uppercase" />
        </div>
    );
}

function RoundedBull({ className, color, text }: {
    className?: string,
    color?: string,
    text: string,
}) {
    return (
        <div className={twMerge("flex flex-row items-center gap-2 border-t-1 border-gray-400/50 pt-[3px]", className)}>
            <div className={twMerge("aspect-square w-2 rounded-full bg-gray-600/30", color)} style={{ backgroundColor: color }} />
            <p className="text-[10px] text-gray-600 font-bold">{ text }</p>
        </div>
    );
}
