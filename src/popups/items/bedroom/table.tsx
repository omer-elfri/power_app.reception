'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { useVisual } from "../../../hooks/useVisual";
import { useAnalysis } from "../../../hooks/useAnalysis";
import { colors } from "../../../types";
import BedRoom from "../../../types/bedroom";
import { getFrenchDate } from "../../../tools/date";

import RoomStatus from "../../../components/RoomStatus";
import NoElem from "../../../components/NoElem";
import { AsideDiv } from "../../../components/AsideDiv";
import { PersonSex2 } from "../../../components/PersonSex";

import { IoWarning } from "react-icons/io5";
import { GiBroom } from "react-icons/gi";
import { HiLightningBolt } from "react-icons/hi";
import { MdDangerous } from "react-icons/md";
import { FaCalendarAlt } from "react-icons/fa";
import { BiBed } from "react-icons/bi";

export default function RoomTable({ roomFiltered, className, gridStyle }: {
  roomFiltered: BedRoom.Type[],
  className?: string,
  gridStyle?: string,
}) {
  const roomStage = Object.entries( Object.groupBy(roomFiltered, room => room.stage) );

  return (
    <div className={twMerge("flex flex-col gap-3", className)}>

      <AsideDiv subClassName={twMerge("text-center !p-0", gridStyle)}>
        <span>CH</span>
        <span>Power</span>
        <span>Status</span>
        <span>Description</span>
      </AsideDiv>

      <NoElem list={roomFiltered} Icon={BiBed} size={70} text="Aucune chambre" className="h-90">

        { roomStage.map(([stage, rooms]) => (
          <React.Fragment key={stage}>

            <div className="grid grid-cols-[10px_auto] gap-2 items-center">
              <div className="pt-[2px] bg-gray-500" />
              <p className="text-[12px] font-bold flex flex-row gap-2">{stage}</p>
            </div>

            <AsideDiv className="py-1" subClassName="gap-0">
              { rooms.map(room => (
                <RoomLine key={room.id} room={room}
                  className={twMerge("last:border-0", gridStyle)}
                />
              )) }
            </AsideDiv>

          </React.Fragment>
        )) }
      </NoElem>
      
    </div>
  );
}

function RoomLine({ room:bedRoom, className }: {
  room: BedRoom.Type,
  className?: string,
}) {
  const { addPopup } = useVisual();
  const { isObsolet } = useAnalysis();

  return (
    <div onClick={() => addPopup(['ROOM', bedRoom.id])}
      className={twMerge("cursor-pointer hover:bg-blue-300/10 text-gray-600 border-b-[1px] border-gray-400/30 \
        hover:[&>*]:scale-95 [&>*]:animate-1 [&>*]:transition-transform [&>*]:duration-200 [&>*]:ease-in-out", className)}>

      <span className="text-black">{bedRoom.id}</span>

      <div className="flex items-center justify-center">
        <HiLightningBolt className={twMerge("", bedRoom.power ? "text-yellow-500" : "text-gray-500/50")} />
      </div>

      <div className="flex flex-row justify-center">
        <RoomStatus room={bedRoom} />
      </div>

      <div className="flex flex-row justify-center items-center gap-3 text-[11px]">
        { bedRoom.check_in ?
          <PersonSex2 size={13} color={colors.sold}
            sexe={bedRoom.check_in.customer.sexe}>
            { bedRoom.check_in.customer.name.toUpperCase() }
          </PersonSex2>

        : bedRoom.booked ? <>
          <FaCalendarAlt color={colors.coming} />
          <span>{ bedRoom.booked.customer.name.toUpperCase() }</span>
        </>

        : bedRoom.cleaning ? <>
          <GiBroom className="text-blue-600" />
          <span>{bedRoom.cleaning.valet?.name || "..."}</span>
        </>

        : bedRoom.clean?.done_at ? <>
          <GiBroom className="text-gray-600/50" />
          <span className="text-gray-800/60">{getFrenchDate(bedRoom.clean.done_at)}</span>
        </>
        
        : null }
      </div>

      <div className="">
        { isObsolet(bedRoom.id) && <IoWarning size={15} className="text-yellow-700" /> }
        { bedRoom.issues.map((issue, i) => (
          <React.Fragment key={i}>
            { issue.priority === 'low' ? <IoWarning size={15} className="text-yellow-700" />
            : issue.priority === 'medium' ? <IoWarning size={15} className="text-red-700" />
            : issue.priority === 'high' ? <MdDangerous size={15} className="text-red-700" />
            : null }
          </React.Fragment>
          
        )) }
      </div>

    </div>
  );
}

