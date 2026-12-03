import { useState } from "react";
import {
    Activity,
    Award,
    DollarSign,
    Eye,
    Package,
    ShoppingBag,
    Store,
    TrendingUp,
    Users,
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
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdminAnalytics } from "./useAdmin.js";
import { formatCurrency, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { AnalyticsDateFilter } from "../../components/common/AnalyticsDateFilter.jsx";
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
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminAnalyticsPage() {
    useDocumentTitle("Marketplace Analytics");
    const [dateParams, setDateParams] = useState({
        range: "30d",
        startDate: "",
        endDate: "",
    });
    const {
        data: analytics,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminAnalytics(dateParams);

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
    const topProducts = analytics?.topProducts || [];
    const sellerPerformance = analytics?.sellerPerformance || [];
    const timeline = analytics?.timeline || [];

    const funnelRows = [
        { label: "Impressions", count: events.productImpressions || 0 },
        { label: "Product Views", count: events.productViews || 0 },
        { label: "Product Clicks", count: events.productClicks || 0 },
        { label: "Searches", count: events.searches || 0 },
        { label: "Category Views", count: events.categoryViews || 0 },
        { label: "Filter Applied", count: events.filters || 0 },
        { label: "Wishlist Adds", count: events.wishlistAdds || 0 },
        { label: "Cart Adds", count: events.cartAdds || 0 },
        { label: "Cart Removals", count: events.cartRemovals || 0 },
        { label: "Checkouts Started", count: events.checkouts || 0 },
        { label: "Purchases", count: events.purchases || 0 },
        { label: "Cancellations", count: events.cancellations || 0 },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Marketplace Analytics
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Platform-wide paid revenue, top products, seller
                    performance, and buyer conversion funnel
                </p>
            </div>

            <AnalyticsDateFilter
                value={dateParams}
                onChange={setDateParams}
                dateRangeMeta={analytics?.dateRange}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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
                            {formatCurrency(analytics?.totalRevenue || 0)}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Orders ({formatNumber(analytics?.totalUnitsSold || 0)} units)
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
                                Registered Users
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
                                Sellers ({formatNumber(analytics?.totalProducts || 0)} products)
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

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                            Daily Marketplace Revenue &amp; Purchases
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {timeline.length === 0 ? (
                            <EmptyState
                                title="No trend activity in range"
                                description="Marketplace daily trends will appear here once buyers browse or place paid orders."
                            />
                        ) : (
                            <div className="h-80 w-full">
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
                            <Activity
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                            Buyer Activity Funnel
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
                                        tick={{ fontSize: 11 }}
                                        interval={0}
                                        angle={-20}
                                        textAnchor="end"
                                        height={56}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 11 }}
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
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Award
                                className="h-4 w-4 text-amber-500"
                                aria-hidden="true"
                            />
                            Top Products (Paid Orders)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {topProducts.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    title="No paid product sales in range"
                                    description="Top selling products appear after paid or delivered orders."
                                />
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Seller</TableHead>
                                        <TableHead>Units</TableHead>
                                        <TableHead className="text-right">
                                            Revenue
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topProducts.map((item) => (
                                        <TableRow key={item.productId}>
                                            <TableCell className="font-medium text-slate-900">
                                                {item.productName}
                                            </TableCell>
                                            <TableCell className="text-slate-600">
                                                {item.storeName}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(item.unitsSold)}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-slate-900">
                                                {formatCurrency(item.revenue)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Store
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                            Seller Performance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {sellerPerformance.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    title="No seller sales in range"
                                    description="Seller revenue leaderboard updates as paid orders arrive."
                                />
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Store</TableHead>
                                        <TableHead>Orders</TableHead>
                                        <TableHead>Units</TableHead>
                                        <TableHead className="text-right">
                                            Revenue
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sellerPerformance.map((seller) => (
                                        <TableRow key={seller.sellerId}>
                                            <TableCell className="font-medium text-slate-900">
                                                {seller.storeName}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(
                                                    seller.ordersCount
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {formatNumber(seller.unitsSold)}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-slate-900">
                                                {formatCurrency(seller.revenue)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>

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
        </div>
    );
}
