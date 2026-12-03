import React from "react";
import { twMerge } from "tailwind-merge";

type CommonInputProps =
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> &
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> &
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
        onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
    };

export default function LabelInput({ label, onChangeText,
    options, className, inputClassName, children, ...props
}: MyLabelProps & CommonInputProps & {
    options?: { k: string, value?: string, disabled?: boolean }[],
    inputClassName?: string,
    onChangeText?: (value: string) => void,
    children?: React.ReactNode,
}) {
    props.id = props.name;
    props.onChange = e => onChangeText?.(e.target.value);

    return (
        <MyLabel label={label} name={props.name} className={className} required={props.required}>{ children ?? (
            options ?
                <select {...props} className={twMerge("w-full font-bold text-[11px] h-7", inputClassName)}>
                    { options.map((option) => (
                        <option key={option.k} value={option.k} disabled={option.disabled}>
                            {option.value ?? option.k}
                        </option>
                    )) }
                </select>

            :  (props.type === 'textarea') ?
                <textarea {...props} className={twMerge("shadow-[inset_0_1px_1px_1px__rgba(0,0,0,0.15)] h-20 \
                    px-2 py-1 text-[11px] font-bold text-gray-800 !border-gray-400 flex-1", inputClassName)}
                />

            :   <input {...props} className={twMerge("w-full font-bold text-[11px] px-3 h-7", inputClassName)} /> ) }
        </MyLabel>
    );
}

type MyLabelProps = {
    label?: string,
    name?: string,
    className?: string,
    children?: React.ReactNode,
    required?: boolean,
}

export function MyLabel({ label, name, className, children, required }: MyLabelProps) {
    return (
        <div className={twMerge("flex flex-col gap-1", className)}>
            { label && <label htmlFor={name} className="font-bold">
                <span className="text-[11px] font-bold">{label} </span>
                { required && <span className="text-red-700">*</span> }
            </label> }
            { children }
        </div>
    );
}
