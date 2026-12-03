import { cn } from "../../lib/utils.js";

export function Skeleton({ className = "" }) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                "animate-pulse rounded-lg bg-slate-200/80",
                className
            )}
        />
    );
}

export function ProductCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
            <Skeleton className="aspect-4/3 w-full rounded-lg" />
            <div className="mt-3 space-y-2">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-8 w-20 rounded-lg" />
                </div>
            </div>
        </div>
    );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
            <div className="space-y-3">
                {Array.from({ length: rows }).map((_, rowIndex) => (
                    <div
                        key={rowIndex}
                        className="grid gap-4"
                        style={{
                            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                        }}
                    >
                        {Array.from({ length: columns }).map((__, colIndex) => (
                            <Skeleton key={colIndex} className="h-5 w-full" />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function PageLoader({ label = "Loading..." }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex min-h-[45vh] flex-col items-center justify-center gap-3 p-8 text-slate-500"
        >
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            <p className="text-sm font-medium">{label}</p>
        </div>
    );
}
