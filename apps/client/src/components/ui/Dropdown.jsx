import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils.js";

export function Dropdown({
    trigger,
    align = "right",
    className = "",
    children,
}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event) => {
            if (!containerRef.current?.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={containerRef} className={cn("relative inline-block", className)}>
            {trigger({ open, toggle: () => setOpen((prev) => !prev) })}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className={cn(
                        "absolute z-50 mt-2 min-w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg",
                        align === "right" ? "right-0" : "left-0"
                    )}
                >
                    {children}
                </div>
            )}
        </div>
    );
}
