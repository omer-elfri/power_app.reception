import { twMerge } from "tailwind-merge";
import { FaArrowRight }  from "react-icons/fa";
import MyButton from "./MyButton";

export default function SectionBox({ className, subClassName, children, top, bottom }: {
  className?: string,
  subClassName?: string,
  children?: React.ReactNode,
  top?: React.ReactNode,
  bottom?: React.ReactNode,
}) {
  return (
    <div className={twMerge("flex flex-col gap-2 border-1 border-gray-400/50 shadow-md px-5 py-3 rounded-sm bg-gray-100/30", className)}>
      { top }
      <div className={twMerge("flex flex-col gap-2 overflow-hidden flex-1", subClassName)}>
        { children }
      </div>
      { bottom }
    </div>
  );
}

export function Title({ icon, children, className, subClassName, right, bar }: {
  icon?: React.ReactNode,
  children: string | React.ReactNode,
  right?: string | React.ReactNode,
  className?: string,
  subClassName?: string,
  bar?: boolean,
}) {
  return (
    <div className={twMerge("flex flex-col gap-2", className)}>

      <div className={twMerge("flex flex-row gap-2 items-center", subClassName)}>
        { icon }
        <div className="flex flex-row gap-2 items-center font-bold text-[12px] uppercase flex-1">{children}</div>
        <div className="flex flex-row gap-2 items-center font-bold text-[12px]">{right}</div>
      </div>
      { bar && <Bar /> }

    </div>
  );
}

export function Bar({ className }: {
  className?: string,
}) {
  return <hr className={twMerge("text-gray-400/50", className)} />
}

export function SeeMore({ onClick, value, className }: {
  onClick?: () => void,
  value?: string,
  className?: string,
}) {
  return (
    <MyButton iconRight={<FaArrowRight />} onClick={onClick}
      className={twMerge("bg-transparent border-t-1 text-left text-blue-600 border-gray-500/30 !p-0 !pt-2 !rounded-none hover:scale-100", className)}>
      <span className="">{ value ?? "Tout voir" }</span>
    </MyButton>
  );
}

