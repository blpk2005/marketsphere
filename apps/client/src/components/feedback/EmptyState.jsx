import { PackageOpen } from "lucide-react";

export function EmptyState({
    icon,
    title = "Nothing here yet",
    description = "There are no items to display right now.",
    action = null,
}) {
    const IconComponent = icon || PackageOpen;

    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <IconComponent className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
                {title}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">
                {description}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
