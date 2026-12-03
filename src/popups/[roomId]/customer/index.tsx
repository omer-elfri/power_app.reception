'use client';

import React from "react";
import { twMerge } from "tailwind-merge";
import { useRequest } from "../../../hooks/useRequest";
import { useBedRoom } from "..";

export default function CustomerForm({ className, children }: {
  className?: string,
  children?: React.ReactNode,
}) {
  const bedRoom = useBedRoom();
  const { check_in } = useRequest();

  const submitHandler = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const sexe = e.target.sexe.value;
    const fullname = e.target.fullname.value;
    const tel = e.target.tel.value;
    const town = e.target.town.value;
    const reason = e.target.reason.value;
    const price = e.target.price.value;
    check_in(bedRoom.id, { sexe, name: fullname, tel, town, reason }, price);
  }

  return (
    <form className={twMerge("flex flex-col gap-3 [&_label]:text-gray-600", className)}
      onSubmit={submitHandler}>{ children }
    </form>
  );
}

