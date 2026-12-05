'use client'

import { twMerge } from "tailwind-merge";
import { useVisual } from "../../../hooks/useVisual";
import BedRoom from "../../../types/bedroom";

import SectionBox from "../../../components/SectionBox";
import NoElem from "../../../components/NoElem";
import { BiBed } from "react-icons/bi";
import { HiLightningBolt } from "react-icons/hi";
import IssueIcon from "../../../components/IssueIcon";
import { formatPrice } from "../../../tools";


export default function LineView2({ roomStages, className }: {
    roomStages: [string, BedRoom.Type[]][],
    className?: string,
}) {
    const { addPopup } = useVisual();
    const gridStyle = "grid grid-cols-[40px_100px_40px_1fr_80px_80px_100px_20px] items-center gap-x-3 px-2";

    return (
        <div className={twMerge("flex flex-col gap-3", className)}>

            <SectionBox className="bg-white"
                subClassName={twMerge("font-bold text-[12px] text-center uppercase", gridStyle)}>
                <span>CH</span>
                <span>Catégorie</span>
                <span>Power</span>
                <span>Nom et Prénoms</span>
                <span>Option</span>
                <span>Remise</span>
                <span>Montant TTC</span>
                <span>!</span>
            </SectionBox>

            <NoElem list={roomStages}
                Icon={BiBed} size={60} text="Aucune correspondance"
                className="p-2 h-100 text-[13px]">
                
                { roomStages.map(([stage, rooms]) => (
                    <div key={stage} className="flex flex-col gap-3">

                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mx-5">
                            <div className="border-t-1 border-gray-400/50" />
                            <span className="font-bold uppercase text-[11px] text-gray-700">{stage}</span>
                            <div className="border-t-1 border-gray-400/50" />
                        </div>

                        {/* <Title className="border-1 border-gray-400/50 shadow-md px-5 py-2 rounded-sm bg-blue-100/30"
                            right={`${rooms.length} chambres`}>{stage}
                        </Title> */}

                        <SectionBox className="py-1" subClassName="py-0">
                            {/* <Title bar right={`${rooms.length} chambres`}>{stage}</Title> */}

                            <div className="flex flex-col">
                                { rooms.map(room => {
                                    const style = twMerge("flex flex-row justify-center", room.customer ? "text-black text-[13px]" : "");
                                    return (
                                    <div key={room.id} className={twMerge(gridStyle, "relative text-[11px] font-bold [&>div]:bg-red400 text-center \
                                        shadow last:shadow-none cursor-pointer hover:bg-blue-200/10 py-3")}
                                        onClick={()=>addPopup(['ROOM', room.id])}>
                            
                                        <span className="text-[14px]">{room.id}</span>
                            
                                        <div className="text-gray-500">{room.category.name}</div>
                            
                                        <div className={twMerge("flex flex-row justify-center gap-2", room.power ? "text-black" : "text-gray-400")}>
                                            <HiLightningBolt size={14} className={room.power ? "text-red-600" : ""} />
                                            {/* <span className="">{room.power ? "Allumée" : "Éteinte"}</span> */}
                                        </div>
                            
                                        <div className={twMerge(style, "uppercase")}>
                                            { room.customer?.name ?? room.booked?.name ?? "" }
                                        </div>
                            
                                        <div className={twMerge(style, "")}>
                                            {/* <CleaningState room={room} /> */}
                                        </div>
                            
                                        <div className={twMerge(style, "")}>
                                            {/* { ( room.customer?.name ?? room.booked?.name ?? "" ).toUpperCase() } */}
                                        </div>
                            
                                        <div className={twMerge(style, "")}>
                                            { room.customer ? formatPrice(room.category.price) : "" }
                                            {/* <CustomerState room={room} /> */}
                                        </div>
                            
                                        <div className="flex flex-row flex-wrap gap-1 justify-end">
                                            { room.issues.map(issue => (
                                                <IssueIcon priority={issue.priority} size={15} />
                                            )) }
                                        </div>
                            
                                    </div>
                                )
                                }) }
                            </div>
                        </SectionBox>

                    </div>
                )) }

            </NoElem>
        </div>
    );
}
