import { cn } from "../../lib/utils.js";

const BADGE_VARIANTS = {
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
};

const STATUS_MAP = {
    approved: { variant: "success", label: "Approved" },
    active: { variant: "success", label: "Active" },
    paid: { variant: "success", label: "Paid" },
    delivered: { variant: "success", label: "Delivered" },
    confirmed: { variant: "info", label: "Confirmed" },
    processing: { variant: "info", label: "Processing" },
    shipped: { variant: "purple", label: "Shipped" },
    pending: { variant: "warning", label: "Pending" },
    draft: { variant: "neutral", label: "Draft" },
    archived: { variant: "neutral", label: "Archived" },
    partially_cancelled: { variant: "warning", label: "Partially Cancelled" },
    suspended: { variant: "danger", label: "Suspended" },
    rejected: { variant: "danger", label: "Rejected" },
    cancelled: { variant: "danger", label: "Cancelled" },
    failed: { variant: "danger", label: "Failed" },
    refunded: { variant: "neutral", label: "Refunded" },
    returned: { variant: "warning", label: "Returned" },
};

export function Badge({
    variant = "neutral",
    className = "",
    children,
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium leading-4",
                BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
                className
            )}
        >
            {children}
        </span>
    );
}

export function StatusBadge({ status, className = "" }) {
    const normalized = String(status || "").toLowerCase();
    const config = STATUS_MAP[normalized] || {
        variant: "neutral",
        label: status || "Unknown",
    };

    return (
        <Badge variant={config.variant} className={className}>
            {config.label}
        </Badge>
    );
}
