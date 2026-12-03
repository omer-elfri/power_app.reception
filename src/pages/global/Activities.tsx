'use client'

import React from "react";
import { twMerge } from "tailwind-merge";
import { useAnalysis } from "../../hooks/useAnalysis";
import { useVisual } from "../../hooks/useVisual";
import { colors } from "../../types";

import SectionBox, { Title } from "../../components/SectionBox";
import ActivityBox from "../../components/ActivityBox";
import { GoArrowUpRight }  from "react-icons/go";
import { IoBed, IoPersonSharp }  from "react-icons/io5";
import { FaCalendarAlt, FaRegCalendarAlt }  from "react-icons/fa";
import { MdCleaningServices, MdWarning }  from "react-icons/md";
import { ImPower }  from "react-icons/im";
import { TbChefHatFilled } from "react-icons/tb";

export default function ActivitySection({ className }: {
  className?: string,
}) {
  const { addPopup } = useVisual();
  const { analysis } = useAnalysis();

  const IssuedRooms = React.useCallback(() => {
    return (
      <div className="rounded text-yellow-800 border-1 px-2 py-[2px] cursor-pointer"
        onClick={() => addPopup(['BEDROOM', 'issue'])}>
        {analysis.critics.length} chambres nécéssitent votre attention
      </div>
    );
  }, [analysis, addPopup]);

  return (
    <SectionBox className={twMerge("", className)} top={
      <Title icon={<FaRegCalendarAlt size={20} />}
        right={ (analysis.critics.length > 0) && <IssuedRooms /> }>
        Activités du jour
      </Title>
    }>

      <div className="flex flex-row items-center gap-1">
        <ActivityBox
          icon={<ImPower size={30} />}
          value={analysis.powered.length}
          name="Chambres" subName="alimentées"
          color={colors.powered}
          onClick={() => addPopup(['BEDROOM', 'powered'])}
        />
        <ActivityBox
          icon={ <div className="flex flex-row">
              <IoPersonSharp size={30} />
              <GoArrowUpRight className="ml-[-8px] " />
            </div>
          }
          value={analysis.solded.length}
          name="Chambres" subName="vendues"
          color={colors.sold}
          onClick={() =>  addPopup(['BEDROOM', 'solded'])}
        />
        <ActivityBox
          icon={<IoBed size={35} />}
          value={analysis.available.length}
          name="Chambres" subName="disponibles"
          color={colors.free+"60"}
          onClick={() =>  addPopup(['BEDROOM', 'free'])}
        />
        <ActivityBox
          icon={<MdCleaningServices size={30} />}
          value={analysis.cleaning.total.length}
          name="Chambres" subName="à néttoyer"
          color={colors.cleaning}
          onClick={() =>  addPopup(['CLEANING'])}
          infobulle={analysis.cleaning.obsolets.length > 0 && (
            <MdWarning title="Certaines chambres sont obsolètes" className="text-yellow-600" />
          ) }
        />
        <ActivityBox
          icon={<FaCalendarAlt size={30} />}
          value={analysis.coming.total.length}
          name="Réservations" subName="aujourd'hui"
          color={colors.coming}
          onClick={() =>  addPopup(['RESERVATION'])}
        />
        <ActivityBox bar={false}
          icon={<TbChefHatFilled size={30} />}
          value={analysis.restaurant.unPaid.length}
          name="Restaurations" subName="impayées"
          color={colors.issue}
          onClick={() =>  addPopup(['RESTAURANT'])}
        />
        {/* <ActivityBox bar={false}
          icon={<FaTools size={30} />}
          value={analysis.critics.length}
          name="Chambres" subName="critiques"
          color={colors.issue}
          onClick={() =>  addPopup(['LIST', 'issue'])}
        /> */}
      </div>

    </SectionBox>
  );
}
