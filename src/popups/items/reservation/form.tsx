'use client';

import React from "react";
import { twMerge } from "tailwind-merge";

import { useRequest } from "../../../hooks/useRequest";
import { useAnalysis } from "../../../hooks/useAnalysis";

import { colors, State } from "../../../types";
import BedRoom from "../../../types/bedroom";
import { CustomerType } from "../../../types/types";

import { DateRange, DayPicker } from "@daypicker/react";
import MyButton from "../../../components/MyButton";
import LabelInput from "../../../components/LabelInput";
import CheckForm from "../../[roomId]/customer/check_form";
import CustomerForm from "../../[roomId]/customer";
import { AsideDiv } from "../../../components/AsideDiv";
import { MdPerson } from "react-icons/md";
import { CustomerState } from "../../../components/RoomStatus";
import { FaCalendarAlt } from "react-icons/fa";
// import { PersonSex2 } from "../../../components/PersonSex";

export default function BookingForm({ className, selectedDate, setSelectedDate
 
}: {
  className?: string,
  selectedDate: DateRange,
  setSelectedDate: State<DateRange>,
}) {
  const { bedRooms, bedRoomTab, getBookedPeriod } = useAnalysis();
  const { new_book } = useRequest();

  const [selectedRoomId, setSelectedRoomId] = React.useState<
    BedRoom.Id>(bedRoomTab.at(0)?.id ?? '');
  const selectedRoom = bedRooms[selectedRoomId];
  const [clientName, setClientName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [disabled, setDisabled] = React.useState(false);

  React.useEffect(() => {
    setDisabled(clientName === "" || !selectedDate.from);
  }, [clientName, selectedDate]);

  return (
    <div className="flex flex-col gap-3">

      <CustomerForm roomId={selectedRoomId}>
        <CheckForm>

        </CheckForm>
      </CustomerForm>


      <AsideDiv title="Réservation"
        icon={<FaCalendarAlt color={colors.coming} />}
        className={twMerge("pb-3", className)}
        bottom={
          <div className="col-span-full flex flex-row justify-end items-center">
            <MyButton name="register" disabled={disabled}
              className="text-white border-1 !py-1"
              style={{ background: colors.coming, borderColor: colors.coming }}
              onClick={async () => {
                const in_at = selectedDate.from ?? new Date();
                const out_at = selectedDate.to ?? new Date(
                  new Date(in_at).setDate(in_at.getDate() + 1) );
                const customer: CustomerType = { sexe: 'Mr', name: clientName };
                await new_book(selectedRoomId, in_at, out_at, customer, description);
              }}
              value="Réserver"
            />
          </div>
        }>

        <div className={twMerge("grid grid-cols-8 gap-x-2 gap-y-2", className)}>
{/* 
          <LabelInput label="Période" className="col-span-full">
            <div className="shadow-[inset_0_2px_4px_4px__rgba(0,0,0,0.15)] rounded px-3 py-1">
              <DayPicker mode="range" className="my-calendar" min={1} required
                selected={selectedDate} onSelect={setSelectedDate}
                disabled={{ before: new Date() }}
              />
            </div>
          </LabelInput> */}

          <LabelInput label="Arrivée" name="in" className="col-span-4">
            <div className="flex flex-row justify-center items-center gap-1 relative bg-white shadow rounded px-2 py-2">
              <span className="text-[18px]">13</span>
              <span className="text-[10px] text-gray-700 mt-1">nov</span>
            </div>
            <div className="flex justify-center items-center relative bg-white shadow rounded">
            </div>
          </LabelInput>

          <LabelInput label="Départ" name="out" className="col-span-4">
            <div className="flex flex-row justify-center items-center gap-1 relative bg-white shadow rounded px-2 py-2">
              <span className="text-[18px]">13</span>
              <span className="text-[10px] text-gray-700 mt-1">nov</span>
            </div>
            <div className="flex justify-center items-center relative bg-white shadow rounded">
            </div>
          </LabelInput>

          <LabelInput label="Chambre" name="roomId" required
            className="col-span-4"
            value={selectedRoomId.toString()} onChangeText={setSelectedRoomId}
            inputClassName="text-[12px] !border-gray-400" options={
            bedRoomTab.map(room => {
              const rsv = getBookedPeriod(selectedDate?.from, selectedDate?.to).getRoomId(room.id);
              return ({ k: room.id.toString(), value: `${room.id} ${rsv
                  ? " - " + rsv.customer.name.toUpperCase()
                  : room.issues.some(issue => issue.priority === 'high') ? " - hors service" : "" }`,
                disabled: !!rsv || room.issues.some(issue => issue.priority === 'high'),
              });
            })
          } />

          <LabelInput label="Prix unitaire" name="price"
              type="number" step={5} min={0} required
              className="col-span-4"
              defaultValue={selectedRoom.category.price}
              // value={datas.price} onChange={e => updateData({ price: parseInt(e.target.value) })}
              // disabled={!!bedRoom.check_in}
              inputClassName={twMerge("text-center text-[13px] py-[5px] text-black !border-gray-400")}
          />

          <LabelInput type='textarea' name="description" label="Description"
            value={description} onChangeText={setDescription}
            className="col-span-full h-25"
            inputClassName="bg-white/50 shadow-none"
          />

        </div>

      </AsideDiv>
      

    </div>
  );
}

