import type { InputHTMLAttributes } from "react";

type InputFieldProps = {
    id: string;
    label: string;
    type?: "text" | "email" | "password" | "number";
    value: string;
    placeholder: string;
    required?: boolean;
    autoComplete?: InputHTMLAttributes<HTMLInputElement>["autoComplete"];
    onChange: (value: string) => void;
}

export default function InputField({
    id,
    label,
    type="text",
    value,
    placeholder,
    required=false,
    autoComplete,
    onChange,
}: InputFieldProps) {
    return (
        <div className="form-field">
            <label className="label" htmlFor={id}>{label}</label>

            <input
             id={id}
             type={type}
             value={value}
             placeholder={placeholder}
             required={required}
             autoComplete={autoComplete}
             className="input"
             onChange={(event) => onChange(event.target.value)}
            />
        </div>
    );
}

