import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/utils.js";

export function Input({
    label,
    error,
    hint,
    type = "text",
    required = false,
    className = "",
    containerClassName = "",
    id: providedId,
    ...props
}) {
    const generatedId = useId();
    const inputId = providedId || generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    const describedBy = [
        hint ? hintId : null,
        error ? errorId : null,
    ]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
        <div className={cn("flex flex-col gap-1.5", containerClassName)}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-sm font-medium text-slate-800"
                >
                    {label}
                    {required && (
                        <span className="ml-1 text-red-600" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}
            <div className="relative">
                <input
                    id={inputId}
                    type={resolvedType}
                    required={required}
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={describedBy}
                    className={cn(
                        "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors",
                        error
                            ? "border-red-500 focus:border-red-600"
                            : "border-slate-300 hover:border-slate-400 focus:border-blue-600",
                        isPassword && "pr-10",
                        "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
                        className
                    )}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-pressed={showPassword}
                        aria-label={
                            showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800"
                    >
                        {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                    </button>
                )}
            </div>
            {hint && !error && (
                <p id={hintId} className="text-xs text-slate-500">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
