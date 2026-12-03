import { twMerge } from "tailwind-merge";
import { MdError, MdWarning } from "react-icons/md";
import { PriorityId } from "../types";

export default function IssueIcon({ priority, size, className }: {
    priority: PriorityId,
    size?: number,
    className?: string,
}) {
    size ??= 15;
    return (
        priority === 'high' ? <MdError size={size} className={twMerge("text-red-800", className)} /> :
        priority === 'medium' ? <MdWarning size={size} className={twMerge("text-red-800", className)} /> :
        priority === 'low' ? <MdWarning size={size} className={twMerge("text-yellow-800", className)} /> : null
    );
}

