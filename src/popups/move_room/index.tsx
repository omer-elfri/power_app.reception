'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../hooks/useAnalysis";
import { useRequest } from "../../hooks/useRequest";
import { useVisual } from "../../hooks/useVisual";
import BedRoom from "../../types/bedroom";

import { CloseBtn, PopupBody } from "..";
import CheckInfos from "../[roomId]/customer/check_infos";
import { Title } from "../../components/SectionBox";
import MyButton from "../../components/MyButton";
import LabelInput from "../../components/LabelInput";
import { FaArrowRightLong } from "react-icons/fa6";

type DataType = {
  roomId: BedRoom.Id | null, 
  description: string,
  price: number,
}

export default function ChooseRoomPopup({ roomId:bedRoomId, className }: {
  roomId: BedRoom.Id,
  className?: string,
}) {
  const { switchPopup, unPopup } = useVisual();
  const { check_move } = useRequest();
  const { bedRooms } = useAnalysis();
  const bedRoom = bedRooms[bedRoomId];
  const [datas, setDatas] = React.useState<DataType>({
    roomId: null, description: "", price: 0, });
  const selectedRoom = datas.roomId ? bedRooms[datas.roomId] : null;

  const updateData = React.useCallback((updated: Partial<DataType>) => {
    setDatas(datas => ({ ...datas, ...updated }));
  }, []);

  const MyTitle = () => {
    return (
      <Title className="text-[20px]" right={<CloseBtn />}>
        <span className="text-[14px]">CH {bedRoomId} - </span>
        <span className="text-[11px] text-gray-600">changer de chambre</span>
      </Title>
    );
  }

  const Bottom = () => {
    return (
      <div className="flex flex-row justify-end gap-3">
        <MyButton className="bg-yellow-700/70 !text-[10px] uppercase text-white"
          disabled={!selectedRoom} onClick={async () => {
            if (!datas.roomId) throw Error("Aucune chambre sélectionnée");
            await check_move(bedRoomId, datas.roomId, datas.price, datas.description);
            unPopup();
            switchPopup(['ROOM', datas.roomId]);
          }}>Déplacer
        </MyButton>
      </div>
    );
  }

  if (!bedRoom) return null;

  return (
    <PopupBody top={<MyTitle />}
      className={twMerge("max-w-100 gap-5 px-4 py-3 gap-y-2", className)}
      subClassName="flex flex-col gap-3" bottom={<Bottom />}
    >
      <CheckInfos room={bedRoom} />
      <SwitchSide roomId={bedRoomId} datas={datas} updateData={updateData} />
      <LabelInput label="Commentaite" type='textarea'
        className="h-30" inputClassName="bg-white/70" />
    </PopupBody>
  );
}

function SwitchSide({ roomId:bedRoomId, datas, updateData, className }: {
  roomId: BedRoom.Id,
  datas: DataType,
  updateData: (updated: Partial<DataType>) => void,
  className?: string,
}) {
  const gridStyle = "grid grid-cols-[1fr_20px_1fr_20px_1fr] gap-3 items-center";
  const boxStyle = "flex flex-row justify-center items-center \
    p-2 rounded bg-white/60 font-bold text-[16px] text-center text-black !border-none";

  return (
    <div className={twMerge("flex flex-col gap-2", className)}>

      <div className={twMerge(gridStyle, "text-gray-800 text-[10px]")}>
        <label>Depuis</label> <div />
        <label>Vers</label> <div />
        <label>Prix</label>
      </div>

      <div className={twMerge(gridStyle, "")}>
        <div className={twMerge(boxStyle, "text-gray-500")}>{bedRoomId}</div>
        <FaArrowRightLong className="text-gray-500" />

        <SelectRoom datas={datas} updateData={updateData}
          className={twMerge(boxStyle, "bg-white")} />
        <FaArrowRightLong className="text-gray-500" />

        <input type="number" name="price" step={5} min={0} required
          value={datas.price} onChange={e => updateData({ price: parseInt(e.target.value) })}
          placeholder="Prix unitaire" className={twMerge(boxStyle, "bg-white w-full")}
        />
      </div>

    </div>
  );
}

function SelectRoom({ datas, updateData, className }: {
  datas: DataType,
  updateData: (updated: Partial<DataType>) => void,
  className?: string,
}) {
  const { bedRooms, bedRoomTab, isObsolet } = useAnalysis();
  const selectedRoom = datas.roomId ? bedRooms[datas.roomId] : null;

  React.useEffect(() => {
    updateData({ price: selectedRoom?.category.price ?? 0 });
  }, [selectedRoom, updateData]);

  return (
    <div className={twMerge("relative", className)}>

      <div className="">{selectedRoom?.name || '...'}</div>

      <select className="absolute inset-0 opacity-0 cursor-pointer"
        onChange={e => updateData({ roomId: e.target.value })}>
        { bedRoomTab.map(room =>
          <option key={room.id} value={room.id} disabled={!!room.customer} className="font-bold">
            { room.name + (
              room.customer ? " - vendue" :
              room.booked ? " - réservée" :
              room.cleaning ? " - à néttoyer" :
              isObsolet(room.id) ? " - sale" :
              room.issues.length > 0  ? " - problematique" : ""
            ) }
          </option>
        ) }
      </select>

    </div>
  );
}

