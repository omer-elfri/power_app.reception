'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";
import { useVisual } from "../../hooks/useVisual";
import { useRequest } from "../../hooks/useRequest";

import { CheckType, TypeWithTrace } from "../../types/types";
import { getString } from "../../tools";
import { getFrenchDateTime } from "../../tools/date";

import SectionBox, { SeeMore, Title } from "../../components/SectionBox";
import NoElem from "../../components/NoElem";
import Room from "../../components/Room";

import { IoArrowUpOutline }  from "react-icons/io5";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import { TbArrowsDoubleNeSw } from "react-icons/tb";
import { GoPerson } from "react-icons/go";
import { FaArrowRight } from "react-icons/fa";

export default function MouvementSection({ className }: {
  className?: string,
}) {
  const { addPopup, } = useVisual();
  const { check_book } = useDataContext();
  const { check_out } = useRequest();

  const gridStyle = "grid grid-cols-[40px_20px_70px_1fr_minmax(auto,40px)] gap-x-3 [&>*]bg-red-500";

  return (
    <SectionBox className={twMerge("", className)}
      top={<Title icon={<TbArrowsDoubleNeSw size={20} />} right={getString(check_book.list.length)}>Mouvements du jour</Title>}
      bottom={<SeeMore value="Toutes les chambres" className="text-gray-500" onClick={() => addPopup(['BEDROOM'])} />}>

      <div className="flex flex-col justify-start text-left text-[11px] font-bold h-full">

        <div className={twMerge("border-y-1 border-gray-400/50 py-[6px] mb-1", gridStyle)}>
          <p className="">Arrivée</p>
          <p className="">CH</p>
          <p className="pl-3">Sens</p>
          <p className="">Client</p>
          <p className="">Départ</p>
        </div>

        <NoElem list={check_book.list} Icon={GoPerson} text="Rien à signaler" className="col-span-full">
          { check_book.list.map(check => (
            <div key={check.id} className={twMerge("py-[5px] cursor-pointer text-gray-600 group", gridStyle)}
              onClick={() => addPopup(['ROOM', check.room_id])}>
    
              <div className="">{getFrenchDateTime(check.created_at)}</div>
    
              <Room id={check.room_id} className={!check.out_at ?
                "group-hover:text-green-800" : "group-hover:text-red-800"}
              />
    
              <MoveSens check={check} />
    
              <div className="truncate text-gray-800"
                onClick={() => addPopup(['ROOM', check.room_id])}>
                { check.customer.name.toUpperCase() }
              </div>
    
              <p className="text-center">
                { check.out_at
                  ? <span>{getFrenchDateTime(check.out_at)}</span>
                  : <span className="text-red-800 a" onClick={e => {
                    e.stopPropagation();
                    check_out(check.room_id);
                  }}>out</span>
                }
              </p>

            </div>
          )) }
        </NoElem>

      </div>

    </SectionBox>
  );
}


function MoveSens({ check }: {
  check: TypeWithTrace<CheckType>,
}) {
  const lastMove = check.history[check.history.length-1];
  if (!lastMove) return <div />;
  return (
    <div className="flex flex-row items-center">
      { check.out_at ? <FiArrowDownRight className="text-red-800" />
      : lastMove.status === 'CHECK_IN' ? <FiArrowUpRight className="text-green-800" />
      : lastMove.status === 'CHECK_MOVE' ? <IoArrowUpOutline className="text-green-800" />
      : null }
      <span className="ml-1">
        { check.out_at ? "Départ"
        : lastMove.status === 'CHECK_IN' ? "Arrivée"
        : lastMove.status === 'CHECK_MOVE' ? <div className="flex flex-row gap-1 items-center flex-wrap">
          <span className="">{lastMove.from_room_id}</span>
          <FaArrowRight size={7} />
          <span className="text-gray-800">{check.room_id}</span>
        </div>
        : null }
      </span>
    </div>
  );
}

''