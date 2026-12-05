'use client'

import React from "react";
import { useAnalysis } from "../../hooks/useAnalysis";

import PageTitle from "../../components/dynamic/PageTitle";
import FilterSection from "./Filter";
import SoldedAside from "./Solded";
import LineView from "./line_view";
import GridView from "./grid_view";
import LineView2 from "./line_view2";

export type FormType = 'line' | 'grid';

export default function RoomsPage() {
    const { bedRoomTab } = useAnalysis();
    const [form, setForm] = React.useState<FormType>('grid');
    const [filteredRooms, setFilteredRooms] = React.useState(bedRoomTab);
    const gridStyle = "grid grid-cols-[1fr_1fr_1fr_1fr_1fr]";

    const roomStages = React.useMemo(() => {
        return Object.entries(
            Object.groupBy(filteredRooms, room => room.stage)
        );
    }, [filteredRooms]);

    return (
        <div className="flex flex-col gap-3 pb-10">

            <PageTitle />

            <LineView2 roomStages={roomStages} />

            {/* <table className="text-center">
                <thead>
                    <tr>
                        <th>N chambre</th>
                        <th>Arrivée</th>
                        <th>Nom et Prénoms</th>
                        <th>Option</th>
                        <th>Remise</th>
                        <th>Description</th>
                        <th>Montant TTC</th>
                    </tr>
                </thead>
                <tbody>
                { bedRoomTab.map(room => (
                    <tr key={room.id}>
                        <td>{room.name}</td>
                        <td>{room.customer ? getFrenchDateTime(room.customer.created_date) : ""}</td>
                        <td>{room.customer?.name}</td>
                        <td>option</td>
                        <td>{room.category.price - 0}</td>
                        <td>{room.customer?.description}</td>
                        <td>{room.category.price}</td>
                    </tr>
                )) }
                </tbody>
            </table> */}

            <div className="grid grid-cols-[250px_1fr] items-start gap-5">

                <div className="flex flex-col gap-5 sticky top-18 self-start">
                    <FilterSection form={form} setForm={setForm}
                        datas={bedRoomTab} setDatas={setFilteredRooms} />
                    <SoldedAside className="min-h-40" />
                </div>

                {/* <div className="flex flex-col gap-2">

                    <div className={twMerge("", gridStyle)}>
                        
                    </div>

                    { bedRoomTab.map(room => (
                        <div key={room.id} className={twMerge("", gridStyle)}>
                            
                        </div>
                    )) }
                </div> */}

                { form === 'line'
                    ? <LineView roomStages={roomStages} />
                    : <GridView roomStages={roomStages} />
                }

            </div>

        </div>
    );
}
