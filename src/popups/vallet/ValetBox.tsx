'use client';

import { twMerge } from "tailwind-merge";
import { useDataContext } from "../../hooks";

import Employer from "../../types/employer";
import { getString } from "../../tools";
import { PersonSex2 } from "../../components/PersonSex";

export default function ValetBox({ cleaner, className, onClick }: {
  cleaner: Employer.Type,
  className?: string,
  onClick?: () => void,
}) {
  const { clean_book } = useDataContext();
  const today = new Date();

  const roomsTotal = clean_book.list.filter(clean => (
    clean.created_at.getDate() === today.getDate() &&
    clean.valet_id === cleaner.id
  ));
  const roomsDone = roomsTotal.filter(clean => clean.done_at);

  return (
    <div key={cleaner.id}
      className={twMerge("grid grid-rows-[1fr_auto] gap-2 p-4 pb-2 bg-white rounded relative border-2 border-transparent \
        animate-1 transition-transform duration-700 ease-in-out", className)} onClick={onClick}>

      <div className="grid gris-cols-2 gap-1 w-12 absolute top-3 right-2 text-white p-2 rounded text-center font-bold">
        <p className="text-black bg-green-800/40">{getString(roomsDone.length)}</p>
        <p className="text-white bg-green-800">{getString(roomsTotal.length)}</p>
      </div>

      <div className="flex justify-center items-center min-h-40">
        <PersonSex2 sexe={cleaner.sexe} size={50} className="text-gray-600" />
      </div>

      <div className="flex flex-row justify-center pt-2 border-t-1 border-gray-400/50">
        <span className="font-bold text-[13px] uppercase text-center">{ cleaner.name }</span>
      </div>

    </div>
  );
}

