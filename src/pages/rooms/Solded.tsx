'use client'

import { twMerge } from "tailwind-merge";

import { useDataContext } from "../../hooks";
import { useAnalysis } from "../../hooks/useAnalysis";
import { formatPrice, getString } from '../../tools';

import SectionBox, { Title } from "../../components/SectionBox";
import SoldRoom from "../../components/SoldRoom";

export default function SoldedAside({ className }: {
    className?: string,
}) {
    const { bedRoomTab } = useAnalysis();
    const { bedroom_ctg_table } = useDataContext();
    const check_ins = bedRoomTab.filter(room => room.check_in);

    return (
        <SectionBox className={twMerge("pb-5", className)}>

            <Title bar className="mb-2" right={getString(check_ins.length)}>Ventes</Title>

            <div className="flex flex-col gap-3">
                { bedroom_ctg_table.list.map((room_ctg) => {
                    const nbCtg = bedRoomTab
                        .filter(room => room.category_id === room_ctg.id);
                    const nbSold = nbCtg.filter(room => room.check_in);

                    return (
                        <SoldRoom key={room_ctg.id}
                            name={room_ctg.name}
                            subName={formatPrice(room_ctg.price)}
                            sold={nbSold.length} total={nbCtg.length}
                        />
                    );
                }) }
            </div>

        </SectionBox>
    );
}
