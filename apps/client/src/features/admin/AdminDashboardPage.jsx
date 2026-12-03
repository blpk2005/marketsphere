import { Link } from "react-router-dom";
import {
    Activity,
    ArrowRight,
    Clock,
    DollarSign,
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
import {
    useAdminAnalytics,
    useAdminSellers,
    usePendingProducts,
    useSellerApplications,
} from "./useAdmin.js";
import { formatCurrency, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminDashboardPage() {
    useDocumentTitle("Admin Overview");

    const {
        data: analytics,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminAnalytics();

    const { data: pendingAppsData } = useSellerApplications({ limit: 5 });
    const { data: pendingProductsData } = usePendingProducts({ limit: 5 });
    const { data: approvedSellersData } = useAdminSellers({
        status: "approved",
        limit: 1,
    });
    const { data: suspendedSellersData } = useAdminSellers({
        status: "suspended",
        limit: 1,
    });

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-56" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-2xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                title="Unable to load marketplace overview"
                message={getApiErrorMessage(error)}
                onRetry={refetch}
            />
        );
    }

    const pendingAppsCount = pendingAppsData?.pagination?.total ?? 0;
    const pendingProductsCount = pendingProductsData?.pagination?.total ?? 0;
    const approvedSellersCount = approvedSellersData?.pagination?.total ?? 0;
    const suspendedSellersCount = suspendedSellersData?.pagination?.total ?? 0;

    const events = analytics?.events || {};
    const activityChartData = [
        { name: "Views", count: events.productViews || 0 },
        { name: "Clicks", count: events.productClicks || 0 },
        { name: "Searches", count: events.searches || 0 },
        { name: "Filters", count: events.filters || 0 },
        { name: "Wishlist", count: events.wishlistAdds || 0 },
        { name: "Cart Adds", count: events.cartAdds || 0 },
        { name: "Checkouts", count: events.checkouts || 0 },
    ];

    const sellerDistributionData = [
        { status: "Approved", count: approvedSellersCount },
        { status: "Pending", count: pendingAppsCount },
        { status: "Suspended", count: suspendedSellersCount },
    ];

    const pendingSellers = pendingAppsData?.sellers || [];
    const pendingProducts = pendingProductsData?.products || [];

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Marketplace Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Live platform totals, moderation queues, and buyer
                        engagement activity
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Link to="/admin/sellers">
                        <Button variant="outline" size="sm">
                            Review Sellers ({pendingAppsCount})
                        </Button>
                    </Link>
                    <Link to="/admin/products">
                        <Button size="sm">
                            Moderate Products ({pendingProductsCount})
                        </Button>
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Marketplace Revenue
                            </span>
                            <DollarSign
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(analytics?.totalRevenue || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Across {formatNumber(analytics?.totalOrders || 0)}{" "}
                            orders
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Total Users
                            </span>
                            <Users
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalUsers || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            All registered accounts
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
                                className="h-4 w-4 text-indigo-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalSellers || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {approvedSellersCount} approved ·{" "}
                            {pendingAppsCount} pending ·{" "}
                            {suspendedSellersCount} suspended
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Products
                            </span>
                            <Package
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(analytics?.totalProducts || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {pendingProductsCount} awaiting moderation
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-8">
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Activity
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                            Marketplace Activity Funnel
                        </CardTitle>
                        <Link
                            to="/admin/analytics"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            Detailed Analytics &rarr;
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={activityChartData}>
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
                                    <Bar
                                        dataKey="count"
                                        name="Events"
                                        fill="#2563eb"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingBag
                                className="h-4 w-4 text-indigo-600"
                                aria-hidden="true"
                            />
                            Seller Status Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={sellerDistributionData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e2e8f0"
                                    />
                                    <XAxis
                                        dataKey="status"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip />
                                    <Bar
                                        dataKey="count"
                                        name="Sellers"
                                        fill="#0f172a"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Moderation Queues Preview */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Clock
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                            />
                            Pending Seller Applications ({pendingAppsCount})
                        </CardTitle>
                        <Link
                            to="/admin/sellers"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            Manage All &rarr;
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {pendingSellers.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                No pending seller applications right now.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {pendingSellers.map((seller) => (
                                    <li
                                        key={seller._id}
                                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {seller.storeName}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {seller.user?.name || "User"} ·{" "}
                                                {seller.user?.email || ""}
                                            </p>
                                        </div>
                                        <Link to={`/admin/sellers/${seller._id}`}>
                                            <Button variant="outline" size="sm">
                                                Review
                                                <ArrowRight
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <Package
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                            Pending Product Approvals ({pendingProductsCount})
                        </CardTitle>
                        <Link
                            to="/admin/products"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            Moderate All &rarr;
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {pendingProducts.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                All product submissions have been reviewed.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {pendingProducts.map((product) => (
                                    <li
                                        key={product._id}
                                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {product.name}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {product.seller?.storeName ||
                                                    "Store"}{" "}
                                                ·{" "}
                                                {product.category?.name ||
                                                    "Category"}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge status={product.status} />
                                            <Link
                                                to={`/admin/products/${product._id}`}
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    Inspect
                                                </Button>
                                            </Link>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Buyer-only counts, active-product-only counts, and
                    time-series growth charts are not returned separately by{" "}
                    <code>GET /api/admin/analytics</code>.
                </p>
            </div>
        </div>
    );
}
