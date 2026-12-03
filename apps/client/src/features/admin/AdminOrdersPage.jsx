import { ShoppingBag } from "lucide-react";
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
                title="Platform-wide order summary"
                description="Marketplace order totals and paid revenue are summarized above."
            />
        </div>
    );
}
