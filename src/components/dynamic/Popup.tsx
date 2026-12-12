'use client'

import { useVisual } from "../../hooks/useVisual";

import Popup from "../../popups";
import RoomPopup from "../../popups/[roomId]";
import ValletPopup from "../../popups/vallet";
import ChooseRoomPopup from "../../popups/move_room";
import SessionPopup from "../../popups/user_session";
import ChangePassPopup from "../../popups/user_session/change_pass";

import BedRoomTab from "../../popups/items/bedroom";
import CleanTab from "../../popups/items/clean";
import ReservationTab from "../../popups/items/reservation";
import RestaurantTab from "../../popups/items/restaurant";

export default function CurrentPopup() {
  const { popupList } = useVisual();
  const popup = popupList.at(0);

  if (!popup) return;

  return <Popup>{
    popup[0] === 'BEDROOM' ? <BedRoomTab status={popup[1]} /> :
    popup[0] === 'CLEANING' ? <CleanTab /> :
    popup[0] === 'RESERVATION' ? <ReservationTab /> :
    popup[0] === 'RESTAURANT' ? <RestaurantTab /> :
    
    popup[0] === 'ROOM' ? <RoomPopup roomId={popup[1]} /> :
    popup[0] === 'MOVE_ROOM' ? <ChooseRoomPopup roomId={popup[1]} /> :
    popup[0] === 'VALLET' ? <ValletPopup roomId={popup[1]} /> :
    popup[0] === 'CHANGE_PASS' ? <ChangePassPopup /> :
    popup[0] === 'USER' ? <SessionPopup /> : null }
  </Popup>
}
