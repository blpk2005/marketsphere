import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils.js";

/**
 * Accessible modal backed by native <dialog>.showModal().
 */
export function Modal({
    isOpen,
    onClose,
    title,
    description,
    size = "md",
    closeOnBackdrop = true,
    children,
}) {
    const dialogRef = useRef(null);
    const titleId = useId();
    const pressedOutsideRef = useRef(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    const sizeClasses = {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
    };

    const isOutsideDialog = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        );
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onClose={() => {
                if (isOpen) onClose?.();
            }}
            onPointerDown={(event) => {
                const dialog = dialogRef.current;
                if (!dialog || !closeOnBackdrop) return;
                pressedOutsideRef.current = isOutsideDialog(event, dialog);
            }}
            onPointerUp={(event) => {
                const dialog = dialogRef.current;
                if (!dialog || !closeOnBackdrop) return;
                if (
                    pressedOutsideRef.current &&
                    isOutsideDialog(event, dialog)
                ) {
                    onClose?.();
                }
                pressedOutsideRef.current = false;
            }}
            className={cn(
                "m-auto w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl",
                sizeClasses[size] || sizeClasses.md
            )}
        >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
                <div>
                    <h1
                        id={titleId}
                        className="text-lg font-semibold text-slate-900"
                    >
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-sm text-slate-500">
                            {description}
                        </p>
                    )}
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                    <X className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
                {children}
            </div>
        </dialog>
    );
}
