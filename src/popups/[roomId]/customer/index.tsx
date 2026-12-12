'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { CheckType, CustomerType, TypeWithTrace } from "../../../types/types";
import BedRoom from "../../../types/bedroom";
import { useAnalysis } from "../../../hooks/useAnalysis";

export default function CustomerForm({ roomId:bedRoomId, className, children }: {
  roomId: BedRoom.Id,
  className?: string,
  children?: React.ReactNode,
}) {
  const { bedRooms } = useAnalysis();
  const bedRoom = bedRooms[bedRoomId];
  const [customer, setCustomer] = React.useState<Partial<CustomerType>>(
    bedRoom.check_in?.customer ?? bedRoom.booked?.customer ?? { });

  const [check, setCheck] = React.useState<Partial<TypeWithTrace<CheckType>>>(
    bedRoom.check_in ?? {
      price: bedRoom.category.price,
      description: bedRoom.booked?.description,
  });

  const updateCustomer = React.useCallback((
    newCtm: Partial<CustomerType>
  ) => {
    setCustomer(old => ({ ...old, ...newCtm }));
  }, []);
  
  const updateCheck = React.useCallback((
    newChk: Partial<CheckType>
  ) => {
    setCheck(old => ({ ...old, ...newChk }));
  }, []);

  return (
    <checkInContext.Provider value={{
      room: bedRoom,
      customer, updateCustomer,
      check, updateCheck
    }}>
      <div className={twMerge("flex flex-col gap-3 [&_label]:text-gray-600", className)}>
        { children }
      </div>
    </checkInContext.Provider>
  );
}


export const checkInContext = React.createContext<{
  room: BedRoom.Type,
  customer: Partial<CustomerType>,
  updateCustomer: (props: Partial<CustomerType>) => void,
  check: Partial<TypeWithTrace<CheckType>>,
  updateCheck: (props: Partial<TypeWithTrace<CheckType>>) => void,
} | null>(null);

export function useCheckForm() {
  const context = React.useContext(checkInContext);
  if (!context) throw new Error('useCheckForm doit être utilisé dans SharedRoomProvider');
  return context;
}

