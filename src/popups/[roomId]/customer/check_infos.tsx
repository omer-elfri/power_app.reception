import { twMerge } from "tailwind-merge";
import { useSharedRoom } from '..';
import { useVisual } from "../../../hooks/useVisual";
import { useRequest } from "../../../hooks/useRequest";
import { useAnalysis } from "../../../hooks/useAnalysis";

import { getFrenchDate, getHour } from "../../../tools/date";
import BedRoom from "../../../types/bedroom";
import { colors } from "../../../types";

import { AsideDiv } from "../../../components/AsideDiv";
import LabelValue from "../../../components/LabelValue";
import MyButton from "../../../components/MyButton";
import { CustomerState } from "../../../components/RoomStatus";
import { MdPerson } from "react-icons/md";

export default function CheckInfos({ room:bedRoom, canSubmit, className }: {
    room?: BedRoom.Type,
    canSubmit?: boolean,
    className?: string,
}) {
    bedRoom ??= useSharedRoom();
    if (!bedRoom.check_in) return null;

    return (
        <AsideDiv title="Informations client"
            icon={<MdPerson size={16} color={colors.sold} className="text-gray-500" />}
            right={<CustomerState room={bedRoom} />}
            className={twMerge("", className)} subClassName="gap-3">

            <div className="grid grid-cols-[1fr_auto_1fr] gap-x-3 gap-y-2">
                <LabelValue label="Date">{getFrenchDate(bedRoom.check_in.created_at)}</LabelValue>
                <div className="row-span-3 h-full border-r-1 border-gray-400" />
                <LabelValue label="Heure">{getHour(bedRoom.check_in.created_at)}</LabelValue>
                <LabelValue label="Sexe">{bedRoom.check_in.customer.sexe === "Mme" ? "Femme" : "Homme"}</LabelValue>
                <LabelValue label="Client" valueClassName="uppercase">{bedRoom.check_in.customer.name}</LabelValue>
                <LabelValue label="Ville">{bedRoom.check_in.customer.town || "..."}</LabelValue>
                <LabelValue label="Téléphone">{bedRoom.check_in.customer.tel || "..."}</LabelValue>
            </div>
            { (bedRoom.check_in.description?.length ?? 0) > 0 && (
                <div className="pt-2 border-t-1 border-gray-500/50">
                    <LabelValue label="Informations supplémentaires" className="flex-wrap min-h-10 ">
                        { bedRoom.check_in.description }
                    </LabelValue>
                </div>
            ) }

            { canSubmit && <SubmitSide room={bedRoom} /> }

        </AsideDiv>
    );
}


function SubmitSide({ room:bedRoom, className }: {
    room: BedRoom.Type,
    className?: string,
}) {
    const { analysis } = useAnalysis();
    const { addPopup } = useVisual();
    const { check_out } = useRequest();

    return (
        <div className={twMerge("flex flex-row justify-end gap-2 pt-2 border-t-1 border-gray-500/40", className)}>

            <MyButton
                disabled={
                    bedRoom.check_in && analysis.free.length === 0 ||
                    !bedRoom.check_in && analysis.solded.length === 0 }
                className="!py-1 !px-2 bg-yellow-700/10 text-yellow-700 border-1 border-yellow-700 !text-[10px]"
                onClick={() => addPopup(['MOVE_ROOM', bedRoom.id])}
            >Déplacer</MyButton>

            <MyButton name='check_out'
                className="!py-1 !px-2 bg-transparent text-red-700 border-1 border-red-700 !text-[10px]"
                onClick={async () => {
                    await check_out(bedRoom.id);
                    if (!bedRoom.cleaning) addPopup(['VALLET', bedRoom.id]);
                }}
            >Check out</MyButton>

        </div>
    );
}

