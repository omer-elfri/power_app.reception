'use client';

import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../../hooks/useAnalysis";
import { formatPrice, getString } from "../../../tools";

import { AsideDiv } from "../../../components/AsideDiv";
import SoldRoom from "../../../components/SoldRoom";
import { useDataContext } from "../../../hooks";
import BedRoom from "../../../types/bedroom";

export default function RoomIssues({ className }: {
  className?: string,
}) {
  const { bedroom_ctg_table } = useDataContext();
  const { bedRoomTab } = useAnalysis();
  const soldRooms = bedRoomTab.filter(room => room.check_in);

  return (
    <AsideDiv title="Ventes" right={getString(soldRooms.length)}
      className={twMerge("", className)}
      subClassName="flex flex-col gap-3">
      { bedroom_ctg_table.list.map((room_ctg) => (
        <RoomCategoryLine key={room_ctg.id} room_ctg={room_ctg} />
      )) }
    </AsideDiv>
  );
}

function RoomCategoryLine({ room_ctg, className }: {
  room_ctg: BedRoom.Category.Type,
  className?: string,
}) {
  const { bedRoomTab } = useAnalysis();
  const categoryRooms = bedRoomTab.filter(
    room => room.category_id === room_ctg.id);

  return (
    <SoldRoom
      name={room_ctg.name}
      subName={formatPrice(room_ctg.price)}
      sold={categoryRooms.filter(room => room.check_in).length}
      total={categoryRooms.length}
      className={twMerge("", className)}
    />
  );
}

