import { Info, ShoppingBag } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdminAnalytics } from "./useAdmin.js";
import { formatCurrency, formatNumber } from "../../lib/utils.js";
import { Card, CardContent } from "../../components/ui/Card.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";

export function AdminOrdersPage() {
    useDocumentTitle("Marketplace Orders");
    const { data: analytics } = useAdminAnalytics();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Marketplace Orders
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Platform-wide order monitoring
                </p>
            </div>

            {analytics && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardContent className="p-5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Total Marketplace Orders
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {formatNumber(analytics.totalOrders || 0)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Paid Marketplace Revenue
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {formatCurrency(analytics.totalRevenue || 0)}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}

            <EmptyState
                icon={ShoppingBag}
                title="Admin order listing endpoint is not implemented in the backend"
                description="Aggregate order and revenue totals are returned by GET /api/admin/analytics, while itemized order listing is currently exposed only for buyers (/api/orders/my-orders) and sellers (/api/seller/orders)."
            />

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Missing backend endpoint: <code>GET /api/admin/orders</code>{" "}
                    (with search, status filter, and pagination) and{" "}
                    <code>GET /api/admin/orders/:id</code>.
                </p>
            </div>
        </div>
    );
}
