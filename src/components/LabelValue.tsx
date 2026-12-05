import React from 'react';
import { twMerge } from 'tailwind-merge';

export default function LabelValue({ label, className, valueClassName, children }: {
  label: string,
  className?: string,
  valueClassName?: string,
  children?: React.ReactNode,
}) {
  return (
    <div className={twMerge('flex flex-row justify-between gap-2', className)}>
      <label className='!text-[10px] text-gray-600'>{label}</label>
      <span className={twMerge('text-[11px]', valueClassName)}>{children}</span>
    </div>
  )
}

