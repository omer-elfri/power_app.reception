'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { PopupBody } from "..";

import { useAnalysis } from "../../hooks/useAnalysis";
import BedRoom from '../../types/bedroom';

import TopSide from "./TopSide";
import PowerOn from "./power_on";
import CommentBox, { WarningLine } from './issue';
import CleaningBox from './cleaning';
import ReservationBox from './reservation';
import HebergmentBox from './hebergment';
import FacturationBox from './facturation';
import { AsideDiv } from "../../components/AsideDiv";

import CustomerForm from "./customer";
import CheckInfos from './customer/check_infos';
import CheckForm from "./customer/check_form";
import CheckInComment from "./customer/check_comment";

export const BedRoomContext = React.createContext<BedRoom.Type | null>(null);
export function useBedRoom() {
  const context = React.useContext(BedRoomContext);
  if (!context) throw new Error('useBedRoom doit être utilisé dans BedRoomProvider');
  return context;
}

export default function RoomPopup({ roomId:bedRoomId, className }: {
  roomId: BedRoom.Id,
  className?: string,
}) {
  const { bedRooms } = useAnalysis();
  const bedRoom = bedRooms[bedRoomId];

  if (!bedRoom) return (
    <p className="font-bold text-white text-[24px]">
      Cette chambre n'est plus accessible
    </p>
  );

  return (
    <BedRoomContext.Provider value={bedRoom}>
      <PopupBody top={<TopSide />}
        className={twMerge('h-160', className)}
        subClassName="grid grid-cols-[3fr_4fr] gap-3 [&>*]:gap-3 flex-1"
        bottom={
          <div className={twMerge("grid grid-cols-3 gap-3", className)}>
            { bedRoom.issues.map((_, i) => <WarningLine key={i} index={i} />) }
          </div> }
      >
        <div className="flex flex-col">
          <CleaningBox />
          <ReservationBox className="flex-1" />
          <CommentBox />
        </div>

        <div className="flex flex-col">
          <PowerOn />

          { bedRoom.customer ? <>
            <CheckInfos canSubmit />
            <FacturationBox className="min-h-50" />
            { bedRoom.customer.actions.length > 1 &&
              <HebergmentBox /> }
          </> : <>
            <CustomerForm>
              <CheckForm />
              <CheckInComment />
            </CustomerForm>
          </> }

          <AsideDiv className="flex-1 opacity-70" />
        </div>

      </PopupBody>
    </BedRoomContext.Provider>
  );
}

