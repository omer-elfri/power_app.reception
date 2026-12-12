'use client';
import React from 'react';
import { twMerge } from 'tailwind-merge';

import { PriorityId, State } from '../../types';
import { useSharedRoom } from '.';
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
  const [priority, setPriority] = React.useState<PriorityId>('low');
  const [message, setMessage] = React.useState("");
  const bedRoom = useSharedRoom();

  return (
    <AsideDiv no_bar title="Signaler un problème"
      right={<IssuePart priority={priority} setPriority={setPriority} />}
      className={twMerge('[&_label]:text-gray-700', className)}>

      <textarea name="message"
        value={message} onChange={e => setMessage(e.target.value)}
        className="shadow-[inset_0_1px_1px_1px_rgba(0,0,0,0.15)] px-3 pt-3 pb-2 \
          h-20 !border-none bg-gray-300/20 text-[11px] text-gray-600"
        placeholder='Entrez le motif'
      />

      <MyButton disabled={!priority || message === ""} onClick={() => {
        checkAlert(async () => {
          if (!priority) throw ['error', "Précisez la priorité"];
          if (message === '') throw ['error', "Entrez un message"];
          addIssue(bedRoom.id, priority, message );
        });
      }}
        className="bg-blue-600 text-white self-end px-3 !py-1 !text-[10px]">Ajouter
      </MyButton>

    </AsideDiv>
  );
}

function IssuePart({ priority, setPriority }: {
  priority: PriorityId,
  setPriority: State<PriorityId>,
}) {
  return (
    <div className='flex flex-row gap-2'>

      <IssusPriority value="low" selectedStyle="text-yellow-800 bg-yellow-800/10"
        priority={priority} setPriority={setPriority}>Bénin
      </IssusPriority>

      <IssusPriority value="medium" selectedStyle="text-red-800 bg-yellow-800/10"
        priority={priority} setPriority={setPriority}>Inquiétant
      </IssusPriority>

      <IssusPriority value="high" selectedStyle="text-red-800 bg-red-800/10"
        priority={priority} setPriority={setPriority}>Grave
      </IssusPriority>

    </div>
  );
}

function IssusPriority({ value, priority, setPriority, className, selectedStyle="", children }: {
  value: PriorityId,
  priority: PriorityId,
  setPriority: State<PriorityId>,
  className?: string,
  selectedStyle?: string,
  children: React.ReactNode,
}) {
  const isSelected = priority === value;
  return (
    <div title={value} onClick={() => setPriority(value)} className={twMerge(
      'flex flex-row items-center gap-1 text-[11px] px-2 py-1 rounded bg-gray-200 cursor-pointer [&>*]bg-red-400',
      isSelected ? selectedStyle : "text-gray-600", className )}>
      <IssueIcon priority={value} size={12} className={isSelected ? "" : "text-gray-600/70"} />
      <p className='uppercase text-[9px] pt-[2px]'>{ children }</p>
    </div>
  );
}

export function WarningLine({ priority, message, className, onClick, onClose }: {
  priority: PriorityId,
  message: string,
  className?: string,
  onClick?: () => void,
  onClose?: () => void,
}) {
  return (
    <div className={twMerge("grid grid-cols-[auto_1fr_auto] items-center gap-2 \
      rounded p-2 text-[11px] bg-white/30 shadow-md border-1",
      priority === 'low' ? "border-yellow-800 bg-yellow-500/5" :
      priority === 'medium' ? "border-red-800 bg-yellow-500/5" :
      priority === 'high' ? "border-red-800 bg-red-500/5" : "", className)}
      onClick={onClick}
    >
      <IssueIcon size={20} priority={priority} />

      <p className="text-[11px] text-gray-700 font-bold">{message}</p>

      { onClose && <ImCross size={10} onClick={onClose}
        className="text-gray-600/60 cursor-pointer" /> }

    </div>
  );
}

