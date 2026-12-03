import { CreditCard, Info, Store } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../../components/ui/Card.jsx";

export function SellerStorePage() {
    useDocumentTitle("Store Profile");
    const { sellerProfile } = useAuth();
    const address = sellerProfile?.address || {};

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Store Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Storefront details registered on MarketSphere
                    </p>
                </div>
                {sellerProfile?.status && (
                    <StatusBadge status={sellerProfile.status} />
                )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Store
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        {sellerProfile?.storeName || "Store"}
                    </CardTitle>
                    <CardDescription>
                        Slug:{" "}
                        <code className="font-mono">
                            {sellerProfile?.slug || "—"}
                        </code>{" "}
                        · Joined {formatDate(sellerProfile?.joinedAt)}
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <p className="text-xs font-medium text-slate-500">
                            Description
                        </p>
                        <p className="mt-1 text-slate-800">
                            {sellerProfile?.description || "No description set"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Contact Email
                        </p>
                        <p className="mt-1 font-medium text-slate-900">
                            {sellerProfile?.contactEmail || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Contact Phone
                        </p>
                        <p className="mt-1 font-medium text-slate-900">
                            {sellerProfile?.phone || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Logo URL
                        </p>
                        <p className="mt-1 truncate text-slate-700">
                            {sellerProfile?.logo || "Not configured"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Address
                        </p>
                        <p className="mt-1 text-slate-700">
                            {[
                                address.street,
                                address.city,
                                address.state,
                                address.country,
                                address.postalCode,
                            ]
                                .filter(Boolean)
                                .join(", ") || "Not configured"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Store profile editing is read-only because the backend does
                    not currently expose a <code>PATCH /api/sellers/me</code>{" "}
                    update endpoint.
                </p>
            </div>
        </div>
    );
}

export function SellerSubscriptionPage() {
    useDocumentTitle("Subscription & Plans");
    const { sellerProfile } = useAuth();
    const plan = sellerProfile?.plan;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Subscription &amp; Plan
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Your active marketplace seller tier and listing limits
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Current Plan: {plan?.name || "Free"}
                    </CardTitle>
                    <CardDescription>
                        Retrieved from <code>GET /api/sellers/me</code>
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Plan Price
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {formatCurrency(plan?.price ?? 0)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Max Non-Archived Products
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {plan?.limits?.maxProducts ?? "—"}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Max Images Per Product
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {plan?.limits?.maxImagesPerProduct ?? "—"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Additional plan tiers (Pro/Business), subscription
                    start/end dates, and self-serve upgrade/checkout APIs are
                    not yet exposed by the backend.{" "}
                    <code>GET /api/sellers/me</code> currently returns{" "}
                    <code>plan.name</code>, <code>plan.price</code>, and{" "}
                    <code>plan.limits</code>.
                </p>
            </div>
        </div>
    );
}
