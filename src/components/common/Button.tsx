type ButtonProps = {
    children: React.ReactNode;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    onClick?: () => void;
    className?: string;
    variant?: "primary" | "text";
}

export default function Button ({
    children,
    type = "button",
    disabled=false,
    onClick,
    className,
    variant = "primary",
}: ButtonProps) {
    const variantClass = variant === "primary" ? "primary-button" : "";

    return (
        <button
         type={type}
         disabled={disabled}
         onClick={onClick}
         className={`${variantClass} ${className ?? ""}`.trim()}
         >
            {children}
         </button>
    );
}