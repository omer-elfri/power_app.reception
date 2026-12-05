'use client';

import React from "react";
import { twMerge } from "tailwind-merge";

import { useRequest } from "../../hooks/useRequest";
import { useAnalysis } from "../../hooks/useAnalysis";

import { DateRange, DayPicker } from "@daypicker/react";
import LabelInput from "../../components/LabelInput";
import { colors, State } from "../../types";
import BedRoom from "../../types/bedroom";
import MyButton from "../../components/MyButton";
import { PersonSex2 } from "../../components/PersonSex";

export default function BookingForm({ className, selectedDate, setSelectedDate }: {
  className?: string,
  selectedDate: DateRange,
  setSelectedDate: State<DateRange>,
}) {
  const { bedRooms, bedRoomTab, getBookedPeriod } = useAnalysis();
  const { book } = useRequest();

  const [selectedRoomId, setSelectedRoomId] = React.useState<
    BedRoom.Id>(bedRoomTab.at(0)?.id ?? '');
  const selectedRoom = bedRooms[selectedRoomId];
  const [clientName, setClientName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [disabled, setDisabled] = React.useState(false);
  const roomBookeds = getBookedPeriod(selectedDate?.from, selectedDate?.to);

  React.useEffect(() => {
    setDisabled(clientName === "" || !selectedDate.from);
  }, [clientName, selectedDate]);

  return (
    <form className={twMerge("grid grid-cols-8 gap-x-2 gap-y-2", className)} onSubmit={async e => {
      e.preventDefault();
      const start_date = selectedDate.from ?? new Date();
      const end_date = selectedDate.to ?? new Date(
        new Date(start_date).setDate(start_date.getDate() + 1) );
      await book(selectedRoomId, { name: clientName, start_date, end_date, description });
    }}>

      <div className="flex flex-col gap-3 col-span-full bg-red400">

        <LabelInput label="Sélectionnez la période" name="period">
          <div className="grid grid-cols-2 gap-x-3 w-full font-bold uppercase">
            <div className="flex flex-col justify-center items-center relative bg-white shadow rounded px-2 py-2">
              <span className="text-[18px]">13</span>
              <span className="text-[11px] text-gray-700">nov</span>
            </div>
            <div className="flex justify-center items-center relative bg-white shadow rounded">
            </div>
          </div>
        </LabelInput>

        <LabelInput label="Sexe" name="sexe">
          <div className="grid grid-cols-2 bg-white/40 uppercase font-bold text-[12px] text-gray-600 text-center rounded">
            <div className="flex flex-col items-center gap-2 rounded bg-white px-1 py-2 shadow-md">
              {/* <PersonSex2 sexe="Mme" size={30} className="text-gray-400" /> */}
              <span>Homme</span>
            </div>
            <div className="flex flex-col items-center gap-2 px-1 py-2">
              {/* <PersonSex2 sexe="Mme" size={30} className="text-gray-400" /> */}
              <span>Femme</span>
            </div>
          </div>
        </LabelInput>

        <LabelInput label="Nom du client" name="clientName" required
          value={clientName} onChangeText={setClientName}
          className="col-span-5"
          inputClassName="bg-white/50 h-8 uppercase !border-gray-400"
        />


        <LabelInput type='textarea' name="description" label="Description"
          value={description} onChangeText={setDescription}
          className="col-span-full h-25"
          inputClassName="bg-white/50 shadow-none"
        />

        
      </div>

      {/* <LabelInput label="Période" className="col-span-full">
        <div className="shadow-[inset_0_2px_4px_4px__rgba(0,0,0,0.15)] rounded px-3 py-1">
          <DayPicker mode="range" className="my-calendar" min={1} required
            selected={selectedDate} onSelect={setSelectedDate}
            disabled={{ before: new Date() }}
          />
        </div>
      </LabelInput> */}

      {/* <LabelInput required label="Sexe" name="sexe"
          options={[
            { k: "Mr", value: "HOMME" },
            { k: "Mme", value: "FEMME" },
          ]}
          className="col-span-3"
          inputClassName="!border-gray-400"
      /> */}

      {/* <LabelInput label="Nom du client" name="clientName" required
        value={clientName} onChangeText={setClientName}
        className="col-span-5"
        inputClassName="uppercase !border-gray-400 shadow-[inset_0_1px_1px_1px__rgba(0,0,0,0.15)]"
      /> */}

      <LabelInput label="Chambre" name="roomId" required
        className="col-span-4"
        value={selectedRoomId.toString()} onChangeText={setSelectedRoomId}
        inputClassName="text-[12px] !border-gray-400" options={
        bedRoomTab.map(room => {
          const rsv = roomBookeds.find(room_rsv => room_rsv.room_id === room.id);
          return ({ k: room.id.toString(), value: `${room.id} ${rsv
              ? " - " + rsv.name.toUpperCase()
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
          // disabled={!!bedRoom.customer}
          inputClassName={twMerge("text-center text-[13px] py-[5px] text-black !border-gray-400")}
      />

      {/* <LabelInput label="Sexe" name="sexe" required
        inputClassName="uppercase h-8 !border-gray-400 shadow-[inset_0_1px_1px_1px__rgba(0,0,0,0.15)]"
      /> */}

      {/* <LabelInput type='textarea' name="description" label="Description"
        value={description} onChangeText={setDescription}
        className="col-span-full h-25"
      /> */}

      <div className="col-span-full flex flex-row justify-end items-center">
        <MyButton name="register" disabled={disabled}
          className="text-white border-1 !py-1"
          style={{ background: colors.coming, borderColor: colors.coming }}>Réserver
        </MyButton>
      </div>

    </form>
  );
}

