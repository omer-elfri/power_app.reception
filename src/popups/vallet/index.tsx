'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../hooks/useAnalysis";
import { useRequest } from "../../hooks/useRequest";
import { useVisual } from "../../hooks/useVisual";
import { useAuth } from "../../hooks/useAuth";
import BedRoom from "../../types/bedroom";

import { PopupBody } from "..";
import MyButton from "../../components/MyButton";
import ValetBox from "./ValetBox";
import Employer from "../../types/employer";

export default function ValletPopup({ roomId:bedRoomId, className }: {
  roomId: BedRoom.Id,
  className?: string,
}) {
  const { cleaners } = useAuth();
  const { bedRooms } = useAnalysis();
  const { unPopup } = useVisual();
  const { clean_room } = useRequest();
  const [selectedValetId, setSelectedValetId] = React.useState<Employer.Id | null>(null);
  const [description, setDescription] = React.useState("");
  const bedRoom = bedRooms[bedRoomId];

  if (!bedRoom)
    return null;
    
  return (
    <PopupBody className={twMerge("bg-transparent gap-6", className)} subClassName="self-center">

      <div className="flex flex-col gap-3 items-center font-bold uppercase">
        <span className="text-white text-[16px]">Entretien pour la chambre</span>
        <span className="text-green-200 text-[36px]">{bedRoomId}</span>
      </div>
      
      <div className="flex flex-col gap-3">
        <label className="!text-[13px] text-white">Choisissez un vallet</label>
        <div className="flex flex-row flex-wrap items-center gap-5 p-2">
          { cleaners.map(cleaner => (
            <ValetBox key={cleaner.id} cleaner={cleaner}
              className={twMerge("w-45", cleaner.id === selectedValetId ? "scale-110" :
                "hover:scale-105 cursor-pointer")}
              onClick={() => setSelectedValetId(cleaner.id)}
            />
          ) )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label className="!text-[13px] text-white">Ajoutez une description</label>
        <input value={description} onChange={e => setDescription(e.target.value)}
          className="bg-white w-100 py-2 px-2 !border-none font-bold text-[14px]" />
      </div>

      <div className="flex flex-row justify-end gap-3">
        <MyButton className="bg-green-800/50 uppercase text-white"
          disabled={!selectedValetId} onClick={() => {
            if (!selectedValetId) return;
            clean_room(bedRoomId, selectedValetId, description);
            unPopup();
          }}>Ajouter
        </MyButton>

        <MyButton className="bg-red-800/50 uppercase text-white" onClick={unPopup}>Fermer</MyButton>
      </div>

    </PopupBody>
  );
}

