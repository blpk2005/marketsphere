import { useId } from "react";
import { cn } from "../../lib/utils.js";

export function Textarea({
    label,
    error,
    hint,
    required = false,
    rows = 4,
    className = "",
    containerClassName = "",
    id: providedId,
    ...props
}) {
    const generatedId = useId();
    const textareaId = providedId || generatedId;
    const errorId = `${textareaId}-error`;
    const hintId = `${textareaId}-hint`;

    const describedBy =
        [hint ? hintId : null, error ? errorId : null]
            .filter(Boolean)
            .join(" ") || undefined;

    return (
        <div className={cn("flex flex-col gap-1.5", containerClassName)}>
            {label && (
                <label
                    htmlFor={textareaId}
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
            <textarea
                id={textareaId}
                rows={rows}
                required={required}
                aria-invalid={error ? "true" : undefined}
                aria-describedby={describedBy}
                className={cn(
                    "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors",
                    error
                        ? "border-red-500 focus:border-red-600"
                        : "border-slate-300 hover:border-slate-400 focus:border-blue-600",
                    "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
                    className
                )}
                {...props}
            />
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
