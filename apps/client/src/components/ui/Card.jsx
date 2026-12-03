import { cn } from "../../lib/utils.js";

export function Card({ className = "", children, ...props }) {
    return (
        <div
            className={cn(
                "rounded-xl border border-slate-200 bg-white shadow-xs",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardHeader({ className = "", children }) {
    return (
        <div
            className={cn(
                "flex flex-col gap-1 border-b border-slate-100 px-5 py-4",
                className
            )}
        >
            {children}
        </div>
    );
}

export function CardTitle({ className = "", children }) {
    return (
        <h2 className={cn("text-base font-semibold text-slate-900", className)}>
            {children}
        </h2>
    );
}

export function CardDescription({ className = "", children }) {
    return (
        <p className={cn("text-sm text-slate-500", className)}>{children}</p>
    );
}

export function CardContent({ className = "", children }) {
    return <div className={cn("p-5", className)}>{children}</div>;
}

export function CardFooter({ className = "", children }) {
    return (
        <div
            className={cn(
                "flex items-center justify-end gap-3 border-t border-slate-100 px-5 py-3.5",
                className
            )}
        >
            {children}
        </div>
    );
}
