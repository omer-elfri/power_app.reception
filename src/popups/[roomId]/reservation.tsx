'use client';

import { twMerge } from 'tailwind-merge';
import { useBedRoom } from '.';
import { useDataContext } from "../../hooks";
import { getFrenchDate } from '../../tools/date';
import { colors } from '../../types';

import { AsideDiv } from '../../components/AsideDiv';
import NoElem from '../../components/NoElem';
import Caster from '../../components/Caster';
import { FaCalendarAlt } from 'react-icons/fa';


export default function ReservationBox({ className }: {
  className?: string,
}) {
  const bedRoom = useBedRoom();
  const { reservation_book } = useDataContext();
  const roomReservations = reservation_book.getRooms(bedRoom.id);
  const gridStyle = "grid grid-cols-[40px_1fr_40px] gap-2 px-2";

  return (
    <AsideDiv no_bar={roomReservations.length > 0} title="Réservations"
      icon={<FaCalendarAlt size={14} className='text-purple-700' />}
      right={<Caster color={colors.coming} value={['RESERVATION']} />}
      className={twMerge('min-h-30', className)} subClassName='gap-0 text-center'>

      <NoElem Icon={FaCalendarAlt} size={35} text="Aucune réservation" list={roomReservations} className="min-h-30">

        <div className={twMerge("text-[11px] py-1 text-gray-800 border-y-1 border-gray-400/40", gridStyle)}>
          <p>Arrivée</p><p>Client</p><p>Départ</p>
        </div>

        <div className='flex flex-col flex-1'>
          { roomReservations.map(rsv => (
            <div key={rsv.id} className={twMerge("text-[11px] py-[7px] border-b-1 \
              border-gray-400/40 last:border-0 text-gray-600", gridStyle)}>
              <p className="text-gray-800">{getFrenchDate(rsv.start_date).slice(0,6)}</p>
              <p className="">{rsv.name.toUpperCase()}</p>
              <p className="text-gray-800">{getFrenchDate(rsv.end_date).slice(0,6)}</p>
            </div>
          )) }
        </div>

      </NoElem>

    </AsideDiv>
  );
}
