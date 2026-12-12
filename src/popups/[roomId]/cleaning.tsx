'use client';

import { twMerge } from 'tailwind-merge';
import { useVisual } from '../../hooks/useVisual';
import { useRequest } from '../../hooks/useRequest';
import BedRoom from '../../types/bedroom';
import { colors } from '../../types';
import { getFrenchDate, getHour } from '../../tools/date';

import { AsideDiv } from '../../components/AsideDiv';
import { CleaningState } from '../../components/RoomStatus';
import MyButton from '../../components/MyButton';
import LabelValue from '../../components/LabelValue';
import Caster from '../../components/Caster';
import NoElem from '../../components/NoElem';

import { GiBroom } from "react-icons/gi";
import { ImCross } from 'react-icons/im';
import { FaCheck } from 'react-icons/fa';
import { useSharedRoom } from '.';

export default function CleaningBox({ className }: {
  className?: string,
}) {
  const bedRoom = useSharedRoom();

  return (
    <AsideDiv title="Entretien" no_bar
      icon={<GiBroom size={13} className="text-blue-700" />}
      right={<>
        <CleaningState room={bedRoom} />
        <Caster color={colors.cleaning} value={['CLEANING']} />
      </>}
      className={twMerge("relative", className)}
      subClassName="gap-2 min-h-15"
      bottom={<BottomButtons room={bedRoom} />}
    >

      <NoElem list={bedRoom.clean ? [1]: []} text="Aucune information" className='border-t-1 border-gray-500/30 h-30'>

        { bedRoom.last_clean?.done_at && <>
          <h2 className='py-1 border-y-1 border-gray-400/50 text-center uppercase text-[9px] text-gray-600'>Dernier néttoyage</h2>
          <LabelValue label='Néttoyée le'>
            <DateTime date={bedRoom.last_clean.done_at} className="text-gray-500" />
          </LabelValue>
          <LabelValue label='Néttoyée par' className="text-gray-500">
            { bedRoom.last_clean.valet ? `${bedRoom.last_clean.valet.sexe} ${bedRoom.last_clean.valet.name}` : '...' }
          </LabelValue>
        </> }

        { bedRoom.cleaning && <>
          <h2 className='py-1 border-y-1 border-gray-400/50 text-center uppercase text-[9px] text-gray-600'>Attribué à</h2>
          <LabelValue label='Attibuée le'>{<DateTime date={bedRoom.cleaning.created_at} />}</LabelValue>
          <LabelValue label='Vallet'>{bedRoom.cleaning.valet?.name || '...'}</LabelValue>
          <LabelValue label='Description' className='flex-wrap'>{bedRoom.cleaning.description || '...'}</LabelValue>
        </> }

      </NoElem>

    </AsideDiv>
  );
}


function DateTime({ date, className }: {
  date: Date,
  className?: string,
}) {
  return (
    <p className={twMerge("", className)}>
      <span>{getFrenchDate(date).slice(0,6)} - </span>
      <span className='text-[10px] text-gray-500'>{getHour(date)}</span>
    </p>
  );
}

function BottomButtons({ room:bedRoom }: {
  room: BedRoom.Type,
}) {
  const { addPopup } = useVisual();
  const { clean_done, clean_cancel } = useRequest();

  return (
    <div className="flex flex-col border-t-1 border-gray-500/30 pt-2">
      { !bedRoom.cleaning ?

        <div className="flex flex-row justify-end">
          <MyButton
            className="!text-[10px] bg-blue-500 text-white !px-2 !py-1 gap-x-1 uppercase"
            onClick={() => addPopup(['VALLET', bedRoom.id])}>Néttoyer
          </MyButton>
        </div>
      :
        <div className="grid grid-cols-2 gap-3">

          <MyButton icon={<ImCross size={10} />}
            className="!text-[10px] border-1 border-red-500 text-red-500 bg-transparant !px-2 !py-1 gap-x-1"
            onClick={() => clean_cancel(bedRoom.id)}>Annuler
          </MyButton>

          <MyButton iconRight={<FaCheck size={12} />}
            className="bg-blue-400/20 !text-[10px] text-blue-500 !px-2 !py-[2px] gap-x-1"
            onClick={() => clean_done(bedRoom.id)}>Terminer
          </MyButton>

        </div>
      }

    </div>
  );
}

