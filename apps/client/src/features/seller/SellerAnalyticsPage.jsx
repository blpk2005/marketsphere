import {
    BarChart3,
    DollarSign,
    Eye,
    Info,
    Lock,
    Package,
    ShoppingBag,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useSellerAnalytics } from "./useSeller.js";
import { formatCurrency, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/Table.jsx";
import { Skeleton, TableSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function SellerAnalyticsPage() {
    useDocumentTitle("Seller Analytics");
    const { sellerProfile } = useAuth();
    const { data, isLoading, isError, error, refetch } = useSellerAnalytics();

    const analyticsExplicitlyDisabled =
        sellerProfile?.plan?.features?.analytics === false;

    if (analyticsExplicitlyDisabled) {
        return (
            <div className="mx-auto max-w-3xl space-y-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Seller Analytics
                </h1>
                <Card>
                    <CardContent className="flex flex-col items-center py-12 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                            <Lock className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <h2 className="mt-4 text-lg font-semibold text-slate-900">
                            Analytics unavailable on {sellerProfile.plan.name}{" "}
                            plan
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-slate-500">
                            Your current subscription plan restricts analytics
                            features. Plan upgrades are not yet exposed via API.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-24 rounded-2xl" />
                    ))}
                </div>
                <TableSkeleton rows={5} columns={5} />
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                title="Unable to load analytics"
                message={getApiErrorMessage(error)}
                onRetry={refetch}
            />
        );
    }

    const totals = data?.totals || { revenue: 0, unitsSold: 0, totalOrders: 0 };
    const products = data?.products || [];
    const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);

    const chartData = products.slice(0, 8).map((p) => ({
        name: p.name.length > 16 ? `${p.name.slice(0, 16)}…` : p.name,
        views: p.views || 0,
        clicks: p.clicks || 0,
        wishlistAdds: p.wishlistAdds || 0,
        cartAdds: p.cartAdds || 0,
    }));

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Store Analytics
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Real revenue, units sold, and per-product engagement funnel
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Paid Revenue
                            </span>
                            <DollarSign
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(totals.revenue)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Units Sold
                            </span>
                            <Package
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(totals.unitsSold)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Paid Orders
                            </span>
                            <ShoppingBag
                                className="h-4 w-4 text-indigo-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(totals.totalOrders)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Product Views
                            </span>
                            <Eye
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(totalViews)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Product Engagement Breakdown
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {chartData.length === 0 ? (
                        <EmptyState
                            title="No product analytics events yet"
                            description="As buyers view, click, save, and add your products to cart, metrics will appear here."
                        />
                    ) : (
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e2e8f0"
                                    />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip />
                                    <Legend />
                                    <Bar
                                        dataKey="views"
                                        name="Views"
                                        fill="#2563eb"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="clicks"
                                        name="Clicks"
                                        fill="#0f172a"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="wishlistAdds"
                                        name="Wishlist Adds"
                                        fill="#f59e0b"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="cartAdds"
                                        name="Cart Adds"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </CardContent>
            </Card>

            {products.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Product Performance Table</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Views</TableHead>
                                    <TableHead>Clicks</TableHead>
                                    <TableHead>Wishlist Adds</TableHead>
                                    <TableHead>Cart Adds</TableHead>
                                    <TableHead>View → Cart</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.map((item) => {
                                    const convRate =
                                        item.views > 0
                                            ? `${Math.round(
                                                  (item.cartAdds / item.views) *
                                                      100
                                              )}%`
                                            : "—";

                                    return (
                                        <TableRow key={item.productId}>
                                            <TableCell className="font-medium text-slate-900">
                                                {item.name}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.views)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.clicks)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.wishlistAdds)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.cartAdds)}
                                            </TableCell>
                                            <TableCell className="font-semibold text-slate-900">
                                                {convRate}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Time-series revenue/order charts and date-range filters are
                    omitted because <code>GET /api/seller/analytics</code>{" "}
                    returns aggregate totals and per-product event counts
                    without time buckets.
                </p>
            </div>
        </div>
    );
}
