import { cn } from "../../lib/utils.js";

export function Table({ className = "", children }) {
    return (
        <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table
                className={cn(
                    "w-full border-collapse text-left text-sm",
                    className
                )}
            >
                {children}
            </table>
        </div>
    );
}

export function TableHeader({ className = "", children }) {
    return (
        <thead
            className={cn(
                "border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600",
                className
            )}
        >
            {children}
        </thead>
    );
}

export function TableBody({ className = "", children }) {
    return (
        <tbody className={cn("divide-y divide-slate-100", className)}>
            {children}
        </tbody>
    );
}

export function TableRow({ className = "", children }) {
    return (
        <tr
            className={cn(
                "transition-colors hover:bg-slate-50/70",
                className
            )}
        >
            {children}
        </tr>
    );
}

export function TableHead({ className = "", scope = "col", children }) {
    return (
        <th
            scope={scope}
            className={cn("px-4 py-3 font-semibold", className)}
        >
            {children}
        </th>
    );
}

export function TableCell({ className = "", children }) {
    return (
        <td className={cn("px-4 py-3.5 text-slate-700", className)}>
            {children}
        </td>
    );
}
