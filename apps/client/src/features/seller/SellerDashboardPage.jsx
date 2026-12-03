import { Link, useNavigate } from "react-router-dom";
import {
    AlertTriangle,
    ArrowRight,
    Clock,
    DollarSign,
    Package,
    Plus,
    ShoppingBag,
    TrendingUp,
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
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useSellerAnalytics,
    useSellerDashboard,
    useSellerProducts,
} from "./useSeller.js";
import { formatCurrency, formatDate, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Skeleton, TableSkeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";

export function SellerDashboardPage() {
    useDocumentTitle("Seller Dashboard");
    const navigate = useNavigate();

    const {
        data: dashboard,
        isLoading: dashLoading,
        isError: dashError,
        error: dashErrObj,
        refetch: refetchDash,
    } = useSellerDashboard();

    const { sellerProfile } = useAuth();
    const analyticsEnabled = sellerProfile?.plan?.features?.analytics !== false;
    const { data: rejectedData } = useSellerProducts({
        status: "rejected",
        limit: 1,
    });
    const { data: allProductsData } = useSellerProducts({ limit: 50 });
    const { data: analyticsData } = useSellerAnalytics(
        {},
        { enabled: analyticsEnabled }
    );

    if (dashLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-56" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-28 rounded-2xl" />
                    ))}
                </div>
                <TableSkeleton rows={4} columns={5} />
            </div>
        );
    }

    if (dashError) {
        return (
            <ErrorState
                title="Unable to load seller dashboard"
                message={getApiErrorMessage(dashErrObj)}
                onRetry={refetchDash}
            />
        );
    }

    const summary = dashboard?.summary || {};
    const recentOrders = dashboard?.recentOrders || [];
    const rejectedCount = rejectedData?.pagination?.total ?? 0;

    // Derive low-stock variants (<= 5 units) from seller's real products
    const lowStockItems = (allProductsData?.products || [])
        .flatMap((product) =>
            (product.variants || [])
                .filter(
                    (variant) =>
                        variant.isActive !== false && (variant.stock || 0) <= 5
                )
                .map((variant) => ({
                    productId: product._id,
                    productName: product.name,
                    variantId: variant._id,
                    sku: variant.sku,
                    stock: variant.stock || 0,
                }))
        )
        .slice(0, 6);

    const chartProducts = (analyticsData?.products || [])
        .slice(0, 6)
        .map((p) => ({
            name: p.name.length > 16 ? `${p.name.slice(0, 16)}…` : p.name,
            views: p.views || 0,
            clicks: p.clicks || 0,
            cartAdds: p.cartAdds || 0,
        }));

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Seller Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Live store metrics, recent orders, and inventory alerts
                    </p>
                </div>

                <Link to="/seller/products/new">
                    <Button>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Product
                    </Button>
                </Link>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Total Revenue
                            </span>
                            <DollarSign
                                className="h-4 w-4 text-emerald-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(summary.totalRevenue || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {formatNumber(summary.unitsSold || 0)} units sold
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Total Orders
                            </span>
                            <ShoppingBag
                                className="h-4 w-4 text-blue-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(summary.totalOrders || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Across all fulfillment stages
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
                                className="h-4 w-4 text-indigo-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatNumber(summary.totalProducts || 0)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {summary.activeProducts || 0} active ·{" "}
                            {summary.pendingProducts || 0} pending ·{" "}
                            {rejectedCount} rejected
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Low-Stock Alerts
                            </span>
                            <AlertTriangle
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {lowStockItems.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Variants with 5 or fewer units
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Product Engagement Chart */}
                <Card className="lg:col-span-7">
                    <CardHeader className="flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp
                                    className="h-4 w-4 text-blue-600"
                                    aria-hidden="true"
                                />
                                Product Engagement
                            </CardTitle>
                        </div>
                        <Link
                            to="/seller/analytics"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            Full Analytics &rarr;
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {!analyticsEnabled ? (
                            <EmptyState
                                title={`Store Analytics locked on ${sellerProfile?.plan?.name || "Free"} plan`}
                                description="Upgrade to Pro or Business to unlock conversion funnels, CTR metrics, and daily trend charts."
                                actionLabel="Upgrade Plan"
                                onAction={() =>
                                    navigate("/seller/subscription")
                                }
                            />
                        ) : chartProducts.length === 0 ? (
                            <EmptyState
                                title="No engagement events yet"
                                description="Views, clicks, and cart additions on your listings will appear here."
                            />
                        ) : (
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartProducts}>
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

                {/* Low-Stock List */}
                <Card className="lg:col-span-5">
                    <CardHeader className="flex-row items-center justify-between">
                        <CardTitle>Inventory Warnings</CardTitle>
                        <Link
                            to="/seller/inventory"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            Manage Stock &rarr;
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {lowStockItems.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                All active variants have healthy stock levels.
                            </p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {lowStockItems.map((item) => (
                                    <li
                                        key={`${item.productId}-${item.variantId}`}
                                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-900">
                                                {item.productName}
                                            </p>
                                            <p className="font-mono text-xs text-slate-500">
                                                {item.sku}
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={
                                                item.stock === 0
                                                    ? "cancelled"
                                                    : "pending"
                                            }
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Recent Orders */}
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Clock
                            className="h-4 w-4 text-slate-500"
                            aria-hidden="true"
                        />
                        Recent Orders
                    </CardTitle>
                    <Link
                        to="/seller/orders"
                        className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                        View All Orders &rarr;
                    </Link>
                </CardHeader>
                <CardContent>
                    {recentOrders.length === 0 ? (
                        <EmptyState
                            icon={ShoppingBag}
                            title="No orders yet"
                            description="Orders containing your products will appear here."
                        />
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {recentOrders.map((order) => (
                                <div
                                    key={order._id}
                                    className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                                >
                                    <div>
                                        <p className="font-mono text-sm font-semibold text-slate-900">
                                            {order.orderNumber}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {order.buyer?.name || "Buyer"} ·{" "}
                                            {formatDate(order.createdAt)} ·{" "}
                                            {order.items?.length || 0} items
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-slate-900">
                                            {formatCurrency(
                                                order.sellerSubtotal
                                            )}
                                        </span>
                                        <StatusBadge status={order.orderStatus} />
                                        <Link to={`/seller/orders/${order._id}`}>
                                            <Button variant="outline" size="sm">
                                                Inspect
                                                <ArrowRight
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
