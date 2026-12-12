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
import FacturationBox from './facturation';

import CustomerForm from "./customer";
import CheckInfos from './customer/check_infos';
import CheckForm, { CheckInComment } from "./customer/check_form";
import { useVisual } from "../../hooks/useVisual";
import { useRequest } from "../../hooks/useRequest";

export const SharedRoomContext = React.createContext<BedRoom.Type | null>(null);
export function useSharedRoom() {
  const context = React.useContext(SharedRoomContext);
  if (!context) throw new Error('useSharedRoom doit être utilisé dans SharedRoomProvider');
  return context;
}

export default function RoomPopup({ roomId:bedRoomId, className }: {
  roomId: BedRoom.Id,
  className?: string,
}) {
  const { deleteIssue } = useRequest();
  const { bedRooms, isObsolet } = useAnalysis();
  const { addPopup } = useVisual();
  const bedRoom = bedRooms[bedRoomId];

  if (!bedRoom) return (
    <p className="font-bold text-white text-[24px]">
      Cette chambre n'est plus accessible
    </p>
  );

  return (
    <SharedRoomContext.Provider value={bedRoom}>
      <PopupBody top={<TopSide />}
        className={twMerge('h-160', className)}
        subClassName="grid grid-cols-[3fr_4fr] gap-3 [&>*]:gap-3 flex-1"
        bottom={
          <div className={twMerge("grid grid-cols-3 gap-3", className)}>

            { isObsolet(bedRoomId) && <WarningLine
              priority='low' className="cursor-pointer"
              message="Cette chambre à besoin de néttoyage"
              onClick={() => addPopup(['VALLET', bedRoomId])}
            /> }

            { bedRoom.issues.map((issue, i) => (
              <WarningLine key={i}
                priority={issue.priority}
                message={issue.message}
                onClose={() => deleteIssue(issue.id)}
              />
            )) }

          </div>
        }
      >
        <div className="flex flex-col">
          <CleaningBox />
          <ReservationBox className="flex-1" />
        </div>

        <div className="flex flex-col">
          <PowerOn />

          { bedRoom.check_in ? <>
            <CheckInfos canSubmit />
            <FacturationBox className="min-h-50" />
          </> : <>
            <CustomerForm roomId={bedRoom.id}>
              <CheckForm />
              <CheckInComment />
            </CustomerForm>
          </> }
        </div>

        <CommentBox className="col-span-full" />

      </PopupBody>
    </SharedRoomContext.Provider>
  );
}

