'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";
import { useVisual } from "../../hooks/useVisual";
import { getString } from "../../tools";

import SectionBox, { SeeMore, Title } from "../../components/SectionBox";
import NoElem from "../../components/NoElem";
import IssueIcon from "../../components/IssueIcon";
import { RiServiceBellLine } from "react-icons/ri";
import { getFrenchDate, getFrenchDateTime } from "../../tools/date";

export default function IssueSection({ className }: {
  className?: string,
}) {
  const { addPopup } = useVisual();
  const { issue_book } = useDataContext();
  const length = issue_book.list.length;

  return (
    <div className="flex flex-col gap-3 my-1">

      { issue_book.list.slice(0,3).map((issue, i) => (
        <div key={i} className={twMerge("grid grid-cols-[12px_1fr_auto] gap-x-5 gap-y-0 \
            px-2 py-2 text-gray-600 text-[11px] font-bold rounded shadow-md",
            issue.priority === 'low' ? "bg-yellow-800/10" :
            issue.priority === 'medium' ? "bg-red-800/10" :
            issue.priority === 'high' ? "bg-red-800/20" : "") }>
          <IssueIcon priority={issue.priority} size={20} className="row-span-2 mt-2" />
          <p className="text-black text-[12px]">{issue.room_id}</p>
          <p className="text-[8px]">
            <span className="text-black">{getFrenchDate(issue.created_at).slice(0,6)} . </span>
            <span>{getFrenchDateTime(issue.created_at)}</span>
          </p>
          <p className="col-span-2">{issue.message}</p>
        </div>
      )) }

    </div>
  );

  return (
    <SectionBox className={twMerge("gap-0", className)}
      top={<Title bar icon={<RiServiceBellLine size={22} />} right={getString(length)}>Problèmes</Title>}
      bottom={<SeeMore value="Voir tout" className="text-gray-500" onClick={() => addPopup(['RESTAURANT'])} />}>

      <NoElem list={issue_book.list} Icon={RiServiceBellLine} text="Vide" bar={true}>

        <div className="flex flex-col gap-1 my-1">

          { issue_book.list.map((issue, i) => (
            <div key={i} className={twMerge("grid grid-cols-[12px_1fr] gap-x-5 gap-y-0 \
                px-2 py-2 text-gray-600 text-[11px] font-bold rounded shadow-md",
                issue.priority === 'low' ? "bg-yellow-800/10" :
                issue.priority === 'medium' ? "bg-yellow-800/10" :
                issue.priority === 'high' ? "bg-red-800/10" : "") }>
              <IssueIcon priority={issue.priority} size={20} className="row-span-2 mt-2" />
              <p className="text-black text-[12px]">{issue.room_id}</p>
              <p className="">{issue.message}</p>
              {/* <p className="">{getTime(issue.created_at)}</p>
              <p className="text-[12px]">{issue.room_id}</p>
              <p className="">{issue.customer.name.toUpperCase() || "..."}</p>
              <p className="">{formatPrice(issue.price)}</p>
              <p className="">{issue.paid
                ? <span className="text-gray-400">payé</span>
                : <span className="text-gray-400">...</span> }
              </p> */}
            </div>
          )) }

        </div>

      </NoElem>

    </SectionBox>
  );
}
