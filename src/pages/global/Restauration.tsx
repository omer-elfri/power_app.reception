'use client'

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";

import { formatPrice, getString } from "../../tools";
import { getTime } from "../../tools/date";

import SectionBox, { SeeMore, Title } from "../../components/SectionBox";
import NoElem from "../../components/NoElem";
import { RiServiceBellLine } from "react-icons/ri";
import { useVisual } from "../../hooks/useVisual";

export default function RestaurationSection({ className }: {
  className?: string,
}) {
  const { addPopup } = useVisual();
  const { restaurant_book } = useDataContext();
  const length = restaurant_book.list.length;

  return (
    <SectionBox className={twMerge("gap-0", className)}
      top={<Title icon={<RiServiceBellLine size={22} />} right={getString(length)}>Restauration</Title>}
      bottom={<SeeMore value="Voir tout" className="text-gray-500" onClick={() => addPopup(['RESTAURANT'])} />}>

      <NoElem list={restaurant_book.list} Icon={RiServiceBellLine} text="Vide" bar={true}>

        <table className="w-full border-separate border-spacing-y-2 [&_th,&_td]:px-3">

          <thead>
            <tr>
              <td colSpan={6}><hr className="text-gray-400/40" /></td>
            </tr>
            <tr className="text-[11px] font-bold">
              <th className="">Heure</th>
              <th className="">Chambre</th>
              <th className="">Client</th>
              <th className="">Article</th>
              <th className="">Prix</th>
              <th className="">Statut</th>
            </tr>
            <tr>
              <td colSpan={6}><hr className="text-gray-400/40" /></td>
            </tr>
          </thead>

          <tbody>
            { restaurant_book.list.map((resto, i) => (
              <tr key={i} className={twMerge("text-center py-2 text-gray-600 text-[11px] font-bold",
                  (i!==length-1) ? "border-b-1 border-gray-400/50" : "") }>
                <td className="">{getTime(resto.created_at)}</td>
                <td className="text-[12px]">{resto.room_id}</td>
                <td className="">{resto.customer.name.toUpperCase() || "..."}</td>
                <td className="">{resto.article}</td>
                <td className="">{formatPrice(resto.price)}</td>
                <td className="">{resto.paid
                  ? <span className="text-gray-400">payé</span>
                  : <span className="text-gray-400">impayé</span> }
                </td>
              </tr>
            )) }
          </tbody>

        </table>

      </NoElem>

    </SectionBox>
  );
}
