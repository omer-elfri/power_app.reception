'use client';
import React from 'react';
import { twMerge } from 'tailwind-merge';

import { PriorityId, State } from '../../types';
import { useBedRoom } from '.';
import { useRequest } from '../../hooks/useRequest';
import { useVisual } from '../../hooks/useVisual';

import { AsideDiv } from '../../components/AsideDiv';
import MyButton from '../../components/MyButton';
import IssueIcon from '../../components/IssueIcon';
import { ImCross } from 'react-icons/im';

export default function CommentBox({ className }: {
  className?: string,
}) {
  const { checkAlert } = useVisual();
  const { addIssue } = useRequest();
  const [priority, setPriority] = React.useState<PriorityId | null>(null);
  const [message, setMessage] = React.useState("");
  const bedRoom = useBedRoom();

  return (
    <form className={twMerge("", className)} onSubmit={e => {
      e.preventDefault();
      checkAlert(async () => {
        if (!priority) throw ['error', "Précisez la priorité"];
        if (message === '') throw ['error', "Entrez un message"];
        addIssue(bedRoom.id, { priority, message });
      });
    }}>
      <AsideDiv title="Signaler un problème" className='[&_label]:text-gray-700'>

        <IssuePart priority={priority} setPriority={setPriority} />

        <textarea name="message" value={message} onChange={e => setMessage(e.target.value)}
          className="shadow-[inset_0_1px_1px_1px_rgba(0,0,0,0.15)] px-3 pt-3 pb-2 \
            h-20 !border-none bg-gray-300/20 text-[11px] text-gray-600"
          placeholder='Entrez le motif'
        />

        <MyButton disabled={!priority || message === ""}
          className="bg-blue-600 text-white self-end px-3 !py-1 !text-[10px]">Ajouter
        </MyButton>

      </AsideDiv>
    </form>
  );
}

function IssuePart({ priority, setPriority }: {
  priority: PriorityId | null,
  setPriority: State<PriorityId | null>,
}) {
  return (
    <div className='flex flex-row gap-2'>

      <IssusPriority value="low" color="text-yellow-600"
        priority={priority} setPriority={setPriority}>Faible
      </IssusPriority>

      <IssusPriority value="medium" color="text-yellow-800"
        priority={priority} setPriority={setPriority}>Moyen
      </IssusPriority>

      <IssusPriority value="high" color="text-red-600"
        priority={priority} setPriority={setPriority}>Haut
      </IssusPriority>

    </div>
  );
}

function IssusPriority({ color, value, priority, setPriority, className, children }: {
  color: string,
  value: PriorityId,
  priority: PriorityId | null,
  setPriority: State<PriorityId | null>,
  className?: string,
  children: React.ReactNode,
}) {
  const isSelected = priority === value;
  return (
    <div title={value} onClick={() => setPriority(value)} className={twMerge(
      'flex flex-row gap-1 items-center text-[11px] px-2 py-1 rounded bg-gray-200 cursor-pointer',
      isSelected ? color : "text-gray-600", className )}>
      <IssueIcon priority={value} size={12} className={isSelected ? "" : "text-gray-600/70"} />
      { children }
    </div>
  );
}

export function WarningLine({ index, className }: {
  index: number,
  className?: string,
}) {
  const bedRoom = useBedRoom();
  const issue = bedRoom.issues[index];
  const { deleteIssue } = useRequest();
  return (
    <div className={twMerge("grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded p-2 text-[11px] bg-white/30 shadow-md border-1",
      issue.priority === 'low' ? "border-yellow-800 bg-yellow-500/5" :
      issue.priority === 'medium' ? "border-red-800 bg-yellow-500/5" :
      issue.priority === 'high' ? "border-red-800 bg-red-500/5" : "", className)}>
      <IssueIcon size={20} priority={issue.priority} />
      <p className="text-[11px] text-gray-700 font-bold">{issue.message}</p>
      <ImCross size={10} onClick={() => deleteIssue(bedRoom.id, index)} className="text-gray-600/60 cursor-pointer" />
    </div>
  );
}

