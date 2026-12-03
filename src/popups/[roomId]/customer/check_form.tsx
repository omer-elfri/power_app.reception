'use client'

import React from "react";
import { twMerge } from "tailwind-merge";
import { useBedRoom } from "..";

import { AsideDiv } from "../../../components/AsideDiv";
import LabelInput from "../../../components/LabelInput";
import { CustomerState } from "../../../components/RoomStatus";
import { MdPerson } from "react-icons/md";

export default function CheckForm({ className }: {
    className?: string,
}) {
    const bedRoom = useBedRoom();
    const [_, setFullName] = React.useState("");
    const clientName = bedRoom.customer?.name ?? bedRoom.booked?.name ?? "";
    const realPrice = bedRoom.category.price;
    const inputStyle = "!border-gray-400 text-gray-700 h-7";

    return (
        <AsideDiv title="Enrégistrement"
            icon={<MdPerson />}
            right={<CustomerState room={bedRoom} />}
            className={twMerge("pb-5", className)}>

            <div className="grid grid-cols-6 gap-x-2 gap-y-2 text-[12px]">

                <LabelInput required label="Sexe" name="sexe"
                    defaultValue={bedRoom.customer?.sexe}
                    options={[
                        { k: "Mr", value: "HOMME" },
                        { k: "Mme", value: "FEMME" },
                    ]}
                    className="col-span-2"
                    inputClassName={twMerge(inputStyle, "")}
                />

                <LabelInput label="Nom complet" required
                    name="fullname" placeholder="ABOU John"
                    defaultValue={clientName.toUpperCase()}
                    onChangeText={setFullName}
                    className="col-span-4"
                    inputClassName={twMerge(inputStyle, "uppercase")}
                />

                <LabelInput label="Téléphone" name="tel" type="tel"
                    defaultValue={bedRoom.customer?.tel?.toString()}
                    placeholder="01 .. .. .. .."
                    className="col-span-3"
                    inputClassName={inputStyle}
                />

                <LabelInput label="Ville" name="town"
                    defaultValue={bedRoom.customer?.town}
                    placeholder="Cotonou"
                    className="col-span-3"
                    inputClassName={twMerge(inputStyle, "py-[5px]")}
                />

                <LabelInput label="Raison du séjour" name="reason"
                    className="col-span-4"
                    defaultValue={bedRoom.customer?.reason}
                    inputClassName={twMerge(inputStyle, "text-[12px] py-[5px]")}
                />

                <LabelInput label="Prix unitaire" name="price"
                    type="number" step={5} min={0} required
                    className="col-span-2"
                    defaultValue={realPrice.toString()}
                    disabled={!!bedRoom.customer}
                    inputClassName={twMerge(inputStyle, "text-center text-[13px] py-[5px] text-black")}
                />

            </div>

        </AsideDiv>
    );
}

