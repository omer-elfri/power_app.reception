'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";
import { useVisual } from "../../hooks/useVisual";
import { useRequest } from "../../hooks/useRequest";

import { colors } from "../../types";
import { CleanType, TypeWithTrace } from "../../types/types";
import { getDuration, getFrenchDateTime } from "../../tools/date";
import { getString } from "../../tools";

import NoElem from "../../components/NoElem";
import SectionBox, { SeeMore, Title } from "../../components/SectionBox";
import { MdOutlineCleaningServices } from "react-icons/md";
import { PiBroom } from "react-icons/pi";

export default function EntretienSection({ className }: {
  className?: string,
}) {
  const { addPopup, } = useVisual();
  const { clean_book } = useDataContext();
  const { clean_done } = useRequest();
  const today = new Date();

  const todayCleaning = clean_book.list.filter(clean => !clean.done_at ||
    clean.created_at.getDate() > today.getDate() );

  return (
    <SectionBox className={twMerge("max-h-[650px]", className)}
        top={<Title icon={<MdOutlineCleaningServices size={16} />} right={getString(todayCleaning.length)}>Entretiens</Title>}
        bottom={<SeeMore value="Voir tout" className="text-gray-500" onClick={() => addPopup(['CLEANING'])} />}>

        <NoElem list={todayCleaning} Icon={PiBroom} text="Vide" bar={true}>
          <table className="flex flex-col text-gray-600">
            <tbody className="">
              { todayCleaning.map((clean, i) => (
                <tr key={i} className="group flex flex-row gap-3 items-start py-2 border-t-1 border-gray-400/50 cursor-pointer"
                  onClick={() => addPopup(['ROOM', clean.room_id])}>

                  <td className="text-[11px] font-bold min-w-9">
                    { getFrenchDateTime(clean.created_at) }
                  </td>

                  <td className={twMerge("text-[12px] font-bold text-black group-hover:text-green-900 \
                    group-hover:scale-105", clean.canceled_at ? "line-through" : "")}>{clean.room_id}
                  </td>

                  <td><CleanStatus clean={clean} /></td>

                  <td className={twMerge("text-[11px] line-clamp-2 font-bold flex-1",
                    clean.canceled_at ? "line-through" : "")}>{ clean.valet?.name || "..." }
                  </td>

                  <td className="text-[11px] font-bold">{
                    clean.done_at ? getDuration(clean.created_at, clean.done_at) :
                    clean.canceled_at ? getDuration(clean.created_at, clean.canceled_at) :
                    <span className="text-blue-800 a" onClick={e => {
                      e.stopPropagation();
                      clean_done(clean.room_id);
                    }}>done</span> }
                  </td>

                </tr>
              )) }
            </tbody>
          </table>
        </NoElem>

    </SectionBox>
  );
}

export function CleanStatus({ clean }: {
  clean: TypeWithTrace<CleanType>,
}) {
  return (
    <div className="w-[6px] rounded-full aspect-square mt-[5px]"
      style={{ backgroundColor: clean.done_at ? colors.cleaning :
        clean.canceled_at ? "#f00" : "#6666" }}
    />
  )
}
