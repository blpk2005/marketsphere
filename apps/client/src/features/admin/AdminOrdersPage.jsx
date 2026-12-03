import { useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdminAnalytics, useAdminOrders } from "./useAdmin.js";
import { formatCurrency, formatDate, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/Table.jsx";
import { TableSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminOrdersPage() {
    useDocumentTitle("Marketplace Orders");
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [orderStatus, setOrderStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");

    const { data: analytics } = useAdminAnalytics();
    const { data, isLoading, isError, error, refetch } = useAdminOrders({
        page,
        limit: 15,
        search,
        orderStatus,
        paymentStatus,
    });

    const orders = data?.orders || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        setSearch(searchInput.trim());
        setPage(1);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Marketplace Orders
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Platform-wide multi-seller order oversight, payment status,
                    and fulfillment tracking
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

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-1 items-center gap-2"
                >
                    <div className="relative flex-1 max-w-sm">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            aria-label="Search by order number"
                            placeholder="Search order number (e.g. MS-)"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                        />
                    </div>
                    <Button type="submit" size="sm" variant="secondary">
                        Search
                    </Button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        aria-label="Filter by order status"
                        value={orderStatus}
                        onChange={(e) => {
                            setOrderStatus(e.target.value);
                            setPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                        <option value="">All order statuses</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="partially_cancelled">
                            Partially Cancelled
                        </option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <select
                        aria-label="Filter by payment status"
                        value={paymentStatus}
                        onChange={(e) => {
                            setPaymentStatus(e.target.value);
                            setPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                        <option value="">All payment statuses</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="refunded">Refunded</option>
                        <option value="failed">Failed</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <TableSkeleton rows={6} columns={7} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load marketplace orders"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No matching orders"
                    description="Try clearing search or status filters to see all platform orders."
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order #</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Buyer</TableHead>
                                <TableHead>Sellers &amp; Items</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Order Status</TableHead>
                                <TableHead className="text-right">
                                    Total
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => {
                                const sellerNames = Array.from(
                                    new Set(
                                        (order.items || []).map(
                                            (i) =>
                                                i.seller?.storeName ||
                                                "Seller"
                                        )
                                    )
                                );
                                const itemCount = (order.items || []).reduce(
                                    (sum, i) => sum + (i.quantity || 0),
                                    0
                                );

                                return (
                                    <TableRow key={order._id}>
                                        <TableCell className="font-mono text-xs font-semibold text-slate-900">
                                            {order.orderNumber}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500">
                                            {formatDate(order.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-sm font-medium text-slate-900">
                                                {order.buyer?.name || "Buyer"}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {order.buyer?.email || "—"}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-sm text-slate-800">
                                                {itemCount} unit
                                                {itemCount === 1 ? "" : "s"}
                                            </p>
                                            <p className="max-w-xs truncate text-xs text-slate-500">
                                                {sellerNames.join(", ")}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <StatusBadge
                                                    status={order.paymentStatus}
                                                />
                                                <span className="text-[11px] uppercase text-slate-400">
                                                    {order.paymentMethod ===
                                                    "cod"
                                                        ? "Cash on Delivery"
                                                        : "Simulated"}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge
                                                status={order.orderStatus}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right font-semibold text-slate-900">
                                            {formatCurrency(order.totalAmount)}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Previous
                            </Button>
                            <span className="text-sm text-slate-600">
                                Page {pagination.page} of{" "}
                                {pagination.totalPages} ({pagination.total}{" "}
                                orders)
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
