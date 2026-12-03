import {
    Activity,
    DollarSign,
    Eye,
    Info,
    Package,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdminAnalytics } from "./useAdmin.js";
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
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminAnalyticsPage() {
    useDocumentTitle("Marketplace Analytics");
    const {
        data: analytics,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminAnalytics();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-56" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-24 rounded-2xl" />
                    ))}
                </div>
                <Skeleton className="h-80 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                title="Unable to load marketplace analytics"
                message={getApiErrorMessage(error)}
                onRetry={refetch}
            />
        );
    }

    const events = analytics?.events || {};
    const funnelRows = [
        { label: "Product Views", count: events.productViews || 0 },
        { label: "Product Clicks", count: events.productClicks || 0 },
        { label: "Searches", count: events.searches || 0 },
        { label: "Filter Applied", count: events.filters || 0 },
        { label: "Wishlist Adds", count: events.wishlistAdds || 0 },
        { label: "Cart Adds", count: events.cartAdds || 0 },
        { label: "Checkouts Started", count: events.checkouts || 0 },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Marketplace Analytics
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Platform-wide revenue (excluding cancelled &amp; returned
                    items) and buyer interaction funnel
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Revenue
                            </span>
                            <DollarSign
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(analytics?.totalRevenue || 0)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Orders
                            </span>
                            <ShoppingBag
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalOrders || 0)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Users
                            </span>
                            <Users
                                className="h-4 w-4 text-indigo-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalUsers || 0)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Sellers
                            </span>
                            <Store
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalSellers || 0)}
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
                                className="h-4 w-4 text-slate-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(events.productViews || 0)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Buyer Activity Distribution
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={funnelRows}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#e2e8f0"
                                />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fontSize: 12 }}
                                />
                                <Tooltip />
                                <Bar
                                    dataKey="count"
                                    name="Recorded Events"
                                    fill="#2563eb"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Package
                            className="h-4 w-4 text-slate-500"
                            aria-hidden="true"
                        />
                        Event Counts Summary
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Event Type</TableHead>
                                <TableHead className="text-right">
                                    Total Recorded
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {funnelRows.map((row) => (
                                <TableRow key={row.label}>
                                    <TableCell className="font-medium text-slate-900">
                                        {row.label}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold text-slate-900">
                                        {formatNumber(row.count)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Date-range filters, time-series revenue/order trends, and
                    per-seller/per-category leaderboards are not exposed by{" "}
                    <code>GET /api/admin/analytics</code>.
                </p>
            </div>
        </div>
    );
}
