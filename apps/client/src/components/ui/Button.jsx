import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils.js";

const VARIANT_CLASSES = {
    primary:
        "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-xs",
    secondary:
        "bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950 shadow-xs",
    outline:
        "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100",
    ghost: "text-slate-700 hover:bg-slate-100 active:bg-slate-200",
    danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-xs",
    amber: "bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-600 font-semibold shadow-xs",
};

const SIZE_CLASSES = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-sm rounded-lg gap-2",
    lg: "h-11 px-5 text-base rounded-xl gap-2",
    icon: "h-9 w-9 rounded-lg",
};

export function Button({
    variant = "primary",
    size = "md",
    type = "button",
    isLoading = false,
    disabled = false,
    className = "",
    children,
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || isLoading}
            className={cn(
                "inline-flex items-center justify-center font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
                VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
                SIZE_CLASSES[size] || SIZE_CLASSES.md,
                className
            )}
            {...props}
        >
            {isLoading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {children}
        </button>
    );
}
