import { useState } from "react";
import { Link } from "react-router-dom";
import {
    BarChart3,
    DollarSign,
    Eye,
    Lock,
    MousePointerClick,
    Package,
    ShoppingBag,
    TrendingUp,
} from "lucide-react";
import {
    Area,
    AreaChart,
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
import { AnalyticsDateFilter } from "../../components/common/AnalyticsDateFilter.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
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

const STOCK_BADGE = {
    healthy: { variant: "success", label: "In Stock" },
    low_stock: { variant: "warning", label: "Low Stock" },
    out_of_stock: { variant: "danger", label: "Out of Stock" },
    archived: { variant: "neutral", label: "Archived" },
};

export function SellerAnalyticsPage() {
    useDocumentTitle("Seller Analytics");
    const { sellerProfile } = useAuth();
    const analyticsExplicitlyDisabled =
        sellerProfile?.plan?.features?.analytics === false;
    const [dateParams, setDateParams] = useState({
        range: "30d",
        startDate: "",
        endDate: "",
    });
    const { data, isLoading, isError, error, refetch } = useSellerAnalytics(
        dateParams,
        { enabled: !analyticsExplicitlyDisabled }
    );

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
                            Upgrade to a higher seller tier to unlock funnel
                            analytics, conversion rates, and revenue trends.
                        </p>
                        <Link to="/seller/subscription" className="mt-5">
                            <Button>View &amp; Upgrade Plan</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-24 rounded-2xl" />
                    ))}
                </div>
                <TableSkeleton rows={5} columns={8} />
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

    const totals = data?.totals || {
        revenue: 0,
        unitsSold: 0,
        totalOrders: 0,
        impressions: 0,
        views: 0,
        clicks: 0,
        cartAdds: 0,
        ctr: 0,
        addToCartRate: 0,
    };
    const products = data?.products || [];
    const timeline = data?.timeline || [];

    const chartData = products.slice(0, 8).map((p) => ({
        name: p.name.length > 16 ? `${p.name.slice(0, 16)}…` : p.name,
        impressions: p.impressions || 0,
        views: p.views || 0,
        clicks: p.clicks || 0,
        cartAdds: p.cartAdds || 0,
    }));

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Store Analytics
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Paid revenue, CTR, conversion rates, stock health, and
                    product-level engagement funnel
                </p>
            </div>

            <AnalyticsDateFilter
                value={dateParams}
                onChange={setDateParams}
                dateRangeMeta={data?.dateRange}
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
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
                            {formatNumber(totals.views)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Click-Through Rate
                            </span>
                            <MousePointerClick
                                className="h-4 w-4 text-violet-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {totals.ctr ?? 0}%
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Add-to-Cart Rate
                            </span>
                            <TrendingUp
                                className="h-4 w-4 text-teal-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {totals.addToCartRate ?? 0}%
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                            Daily Revenue &amp; Views Trend
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {timeline.length === 0 ? (
                            <EmptyState
                                title="No timeline data in range"
                                description="Activity and paid order trends for the selected period will chart here."
                            />
                        ) : (
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={timeline}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#e2e8f0"
                                        />
                                        <XAxis
                                            dataKey="date"
                                            tick={{ fontSize: 11 }}
                                        />
                                        <YAxis
                                            allowDecimals={false}
                                            tick={{ fontSize: 11 }}
                                        />
                                        <Tooltip />
                                        <Legend />
                                        <Area
                                            type="monotone"
                                            dataKey="revenue"
                                            name="Revenue (INR)"
                                            stroke="#10b981"
                                            fill="#d1fae5"
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="views"
                                            name="Views"
                                            stroke="#2563eb"
                                            fill="#dbeafe"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </CardContent>
                </Card>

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
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#e2e8f0"
                                        />
                                        <XAxis
                                            dataKey="name"
                                            tick={{ fontSize: 11 }}
                                        />
                                        <YAxis
                                            allowDecimals={false}
                                            tick={{ fontSize: 11 }}
                                        />
                                        <Tooltip />
                                        <Legend />
                                        <Bar
                                            dataKey="impressions"
                                            name="Impressions"
                                            fill="#94a3b8"
                                            radius={[4, 4, 0, 0]}
                                        />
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
            </div>

            {products.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Product Performance &amp; Stock Health
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead>Impr.</TableHead>
                                    <TableHead>Views</TableHead>
                                    <TableHead>Clicks</TableHead>
                                    <TableHead>CTR</TableHead>
                                    <TableHead>Cart Adds</TableHead>
                                    <TableHead>View → Cart</TableHead>
                                    <TableHead>Units Sold</TableHead>
                                    <TableHead className="text-right">
                                        Revenue
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.map((item) => {
                                    const stockCfg =
                                        STOCK_BADGE[item.stockStatus] ||
                                        STOCK_BADGE.healthy;

                                    return (
                                        <TableRow key={item.productId}>
                                            <TableCell className="font-medium text-slate-900">
                                                {item.name}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-mono text-xs text-slate-700">
                                                        {formatNumber(item.stock)}
                                                    </span>
                                                    <Badge
                                                        variant={
                                                            stockCfg.variant
                                                        }
                                                    >
                                                        {stockCfg.label}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.impressions)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.views)}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.clicks)}
                                            </TableCell>
                                            <TableCell>
                                                {item.ctr ?? 0}%
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.cartAdds)}
                                            </TableCell>
                                            <TableCell>
                                                {item.addToCartRate ?? 0}%
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.unitsSold)}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-slate-900">
                                                {formatCurrency(item.revenue)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
