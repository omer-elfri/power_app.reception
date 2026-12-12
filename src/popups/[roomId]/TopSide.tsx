'use client';

import { twMerge } from "tailwind-merge";
import { CloseBtn } from "..";

import { useSharedRoom } from '.';
import { useVisual } from "../../hooks/useVisual";
import { useAnalysis } from "../../hooks/useAnalysis";

import { Title } from "../../components/SectionBox";
import { CleaningState, CustomerState } from "../../components/RoomStatus";
import Caster from "../../components/Caster";
import { BiBed } from "react-icons/bi";

export default function MyTitle({ className }: {
  className?: string,
}) {
  const bedRoom = useSharedRoom();
  const { bedRoomTab } = useAnalysis();
  const { switchPopup } = useVisual();

  return (
    <Title bar icon={<BiBed size={19} />} right={<CloseBtn />}
      className={twMerge("text-gray-500", className)}>
      <select className="!border-0 text-black text-[15px]"
        value={bedRoom.id} onChange={e => switchPopup(['ROOM', e.target.value])}>
        { bedRoomTab.map(room => <option key={room.id}>{room.id}</option>) }
      </select>
      <CleaningState room={bedRoom} />
      <CustomerState room={bedRoom} />
      <Caster value={["BEDROOM"]} />
    </Title>
  );
}

