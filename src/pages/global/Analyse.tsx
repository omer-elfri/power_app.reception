'use client'

import { PieChart } from '@mui/x-charts/PieChart';
import { colors } from "../../types";
import { useAnalysis } from "../../hooks/useAnalysis";
import SectionBox, { Title } from '../../components/SectionBox';
import { twMerge } from 'tailwind-merge';
import { getString } from '../../tools';

export default function AnalyseSection({ className }: {
  className?: string,
}) {
  const { bedRoomTab } = useAnalysis();

  const data = [
    { label: 'Vendues',
      color: colors.sold,
      value: bedRoomTab.filter(room => room.customer).length,
    },
    { label: 'Réservées',
      color: colors.coming,
      value: bedRoomTab.filter(room => room.booked).length,
    },
    { label: 'En néttoyage',
      color: colors.cleaning,
      value: bedRoomTab.filter(room => room.cleaning).length,
    },
    { label: 'Hors service',
      color: colors.issue,
      value: bedRoomTab.filter(room => room.issues
        .some(issue => issue.priority === 'high')).length,
    },
    { label: 'Disponibles',
      color: '#8997aa30',
      value: bedRoomTab.filter(room => !room.customer).length,
    },
  ];

  return (
    <SectionBox className={twMerge("", className)}
      top={<Title>Analyse</Title>}
      subClassName="w-full gap-3">

      <PieChart
        className="self-center"
        width={140}
        height={140}
        hideLegend={true}
        series={[{
          innerRadius: 20,
          outerRadius: 70,
          data: bedRoomTab.length > 0 ? data : [{
            label: 'Chargement...',
            value: 1,
            color: '#8997aa30'
          }],
          // arcLabel: 'value',
          paddingAngle: 1,
          cornerRadius: 5,
          startAngle: 25,
          endAngle: -325,
        }]}
      />
      <table className="">
        <tbody>
          { data.map(({label, value, color}) => <tr key={label} className="py-2 font-bold">
            <td className="py-[7px] pr-1">
              <div className="w-[10px] rounded-full aspect-square" style={{ backgroundColor: color }} />
            </td>
            <td className="text-[12px] text-gray-600">{label}</td>
            <td className="text-[12px] text-right pl-1">{getString(value)}</td>
          </tr> ) }
        </tbody>
      </table>

    </SectionBox>
  );
}
