'use client'

import { twMerge } from "tailwind-merge";
import { useBedRoom } from "..";

import { AsideDiv } from "../../../components/AsideDiv";
import LabelInput from "../../../components/LabelInput";
import MyButton from "../../../components/MyButton";
import { FaCheck, FaRegComment } from "react-icons/fa";

export default function CheckInComment({ className }: {
    className?: string,
}) {
  const bedRoom = useBedRoom();
    return (
        <AsideDiv icon={<FaRegComment />} title="Commentaire" className={twMerge("", className)} subClassName="gap-3">

            <LabelInput type='textarea' label="Infos supplémentaires" name='description'
                className={twMerge("text-[11px] min-h-30 h-8")}
                inputClassName="bg-gray-300/20 !border-none"
                defaultValue={bedRoom.customer?.description ?? bedRoom.booked?.description}
                // placeholder="IFU / entreprise / autre description"
            />

            <MyButton name="check_in" iconRight={<FaCheck />} className="self-end bg-blue-500 !py-1 text-white">Check in</MyButton>

        </AsideDiv>
    );
}

