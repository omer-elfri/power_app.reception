'use client'

import { twMerge } from "tailwind-merge";
import { useCheckForm } from ".";
import { useDataContext } from "../../../hooks";
import { Sex } from "../../../types";

import { AsideDiv } from "../../../components/AsideDiv";
import LabelInput from "../../../components/LabelInput";
import { CustomerState } from "../../../components/RoomStatus";
import MyButton from "../../../components/MyButton";
import { MdBedtime, MdPerson } from "react-icons/md";
import { FaCheck } from "react-icons/fa";
import { useRequest } from "../../../hooks/useRequest";

const inputStyle = "!border-gray-400 text-gray-700 h-7";

export default function CheckForm({ className }: {
    className?: string,
}) {
    const { customer_list } = useDataContext();
    const { room:bedRoom, customer, updateCustomer } = useCheckForm();

    return (
        <AsideDiv title="Enrégistrement"
            icon={<MdPerson />}
            right={<CustomerState room={bedRoom} />}
            className={twMerge("pb-3", className)}>

            <div className="grid grid-cols-6 gap-x-2 gap-y-2 text-[12px]">

                <LabelInput required label="Sexe" name="sexe"
                    value={customer.sexe}
                    onChangeText={sexe => updateCustomer({sexe: sexe as Sex})}
                    options={[
                        { k: "Mr", value: "HOMME" },
                        { k: "Mme", value: "FEMME" },
                    ]}
                    className="col-span-2"
                    inputClassName={twMerge(inputStyle, "")}
                />

                <LabelInput label="Nom complet" required
                    name="fullname" placeholder="ABOU John"
                    value={customer.name?.toUpperCase()}
                    onChangeText={name => updateCustomer({name})}
                    className="col-span-4"
                    inputClassName={twMerge(inputStyle, "uppercase")}
                />

                <LabelInput label="Téléphone"
                    name="tel" type="tel"
                    value={customer.tel ?? ""}
                    onChangeText={tel => updateCustomer({tel})}
                    placeholder="01 .. .. .. .."
                    className="col-span-3"
                    inputClassName={inputStyle}
                />

                <LabelInput label="Ville" name="town"
                    value={customer.town ?? ""}
                    onChangeText={town => updateCustomer({town})}
                    placeholder="Cotonou"
                    className="col-span-3"
                    inputClassName={twMerge(inputStyle, "py-[5px]")}
                />

            </div>

            <hr className="border-gray-400/50 mt-3" />

            <MyButton className="self-end !py-1 !text-[11px] text-gray-700" onClick={async () => {
                const r = await customer_list.select(table => table.select('*')
                    .eq('name', customer.name).eq('tel', customer.tel) );
                console.log('r', r);
            }} value="Vérifier" />

        </AsideDiv>
    );
}


export function CheckInComment({ className }: {
    className?: string,
}) {
    const { check_in } = useRequest();
    const { room:bedRoom, check, customer, updateCheck } = useCheckForm();

    return (
        <AsideDiv title="Détails du Séjour"
            icon={<MdBedtime size={13} className="text-gray-400" />}
            className={twMerge("", className)} subClassName="gap-3">

            <div className="grid grid-cols-6 gap-x-2 gap-y-2 text-[12px]">

                <LabelInput label="Raison du séjour" name="reason"
                    className="col-span-4" value={check.reason ?? ""}
                    onChangeText={reason => updateCheck({reason})}
                    inputClassName={twMerge(inputStyle, "text-[12px] py-[5px]")}
                />

                <LabelInput label="Prix unitaire" name="price" required
                    type="number" step={5} min={0}
                    className="col-span-2" value={check.price?.toString() ?? ""}
                    onChangeText={price => updateCheck({price: parseInt(price)})}
                    disabled={!!bedRoom.check_in}
                    inputClassName={twMerge(inputStyle, "text-center text-[13px] py-[5px] text-black")}
                />

            </div>

            <LabelInput type='textarea' label="Infos supplémentaires" name='description'
                className={twMerge("text-[11px] min-h-30 h-8")}
                inputClassName="bg-gray-300/20 !border-none"
                defaultValue={bedRoom.check_in?.description ?? bedRoom.booked?.description}
                value={check.description?.toString() ?? ""}
                onChangeText={description => updateCheck({description})}
                // placeholder="IFU / entreprise / autre description"
            />

            <MyButton name="check_in" iconRight={<FaCheck />}
                className="self-end bg-blue-500 !py-1 text-white" onClick={() => {
                    check_in(bedRoom.id, check, customer);
                }} value="Check in" />

        </AsideDiv>
    );
}

