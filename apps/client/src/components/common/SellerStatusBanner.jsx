import { Link } from "react-router-dom";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    XCircle,
} from "lucide-react";
import { StatusBadge } from "../ui/Badge.jsx";
import { Button } from "../ui/Button.jsx";

const STATUS_META = {
    pending: {
        icon: Clock,
        tone: "border-amber-200 bg-amber-50 text-amber-900",
        title: "Seller application under review",
        message:
            "Our admin team is reviewing your store application. You will unlock the Seller Portal once approved.",
    },
    approved: {
        icon: CheckCircle2,
        tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
        title: "Your seller store is approved",
        message:
            "You can publish listings, manage inventory, and process customer orders in the Seller Portal.",
    },
    rejected: {
        icon: XCircle,
        tone: "border-red-200 bg-red-50 text-red-900",
        title: "Seller application rejected",
        message:
            "Your previous application was not approved. You can update your store details and re-apply below.",
    },
    suspended: {
        icon: AlertTriangle,
        tone: "border-red-200 bg-red-50 text-red-900",
        title: "Seller store suspended",
        message:
            "Your store is currently suspended by marketplace administration. Listings are hidden from buyers.",
    },
};

export function SellerStatusBanner({ sellerProfile, showPortalAction = false }) {
    if (!sellerProfile) return null;

    const meta = STATUS_META[sellerProfile.status] || STATUS_META.pending;
    const Icon = meta.icon;

    return (
        <div
            role="status"
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${meta.tone}`}
        >
            <div className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">{meta.title}</p>
                        <StatusBadge status={sellerProfile.status} />
                    </div>
                    <p className="mt-1 text-sm opacity-90">{meta.message}</p>
                    <p className="mt-1 text-xs opacity-75">
                        Store: <strong>{sellerProfile.storeName}</strong>
                        {sellerProfile.plan?.name
                            ? ` · Plan: ${sellerProfile.plan.name}`
                            : ""}
                    </p>
                </div>
            </div>
            {showPortalAction && sellerProfile.status === "approved" && (
                <Link to="/seller" className="shrink-0">
                    <Button size="sm" variant="secondary">
                        Open Seller Portal
                    </Button>
                </Link>
            )}
        </div>
    );
}
