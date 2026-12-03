import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    ShoppingBag,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useSellerOrders } from "./useSeller.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Select } from "../../components/ui/Select.jsx";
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

const ORDER_STATUS_OPTIONS = [
    { value: "", label: "All Fulfillment Statuses" },
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
    { value: "returned", label: "Returned" },
];

export function SellerOrdersPage() {
    useDocumentTitle("Seller Orders");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, error, refetch } = useSellerOrders({
        page,
        limit: 10,
        status: statusFilter || undefined,
    });

    const orders = data?.orders || [];
    const pagination = data?.pagination || { page: 1, pages: 1, total: 0 };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Store Orders
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage fulfillment for items ordered from your store
                    </p>
                </div>

                <div className="w-56">
                    <Select
                        aria-label="Filter by fulfillment status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={7} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load store orders"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No orders found"
                    description={
                        statusFilter
                            ? "No orders match the selected fulfillment status."
                            : "Orders containing your store's products will appear here."
                    }
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order #</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Buyer</TableHead>
                                <TableHead>Your Items</TableHead>
                                <TableHead>Store Subtotal</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Order Status</TableHead>
                                <TableHead className="text-right">
                                    Manage
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => (
                                <TableRow key={order._id}>
                                    <TableCell className="font-mono font-semibold text-slate-900">
                                        {order.orderNumber}
                                    </TableCell>
                                    <TableCell className="text-slate-600">
                                        {formatDate(order.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <p className="font-medium text-slate-900">
                                            {order.buyer?.name || "Buyer"}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {order.buyer?.email || ""}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1">
                                            {(order.items || []).map((item) => (
                                                <div
                                                    key={item._id}
                                                    className="flex items-center gap-2 text-xs"
                                                >
                                                    <span className="max-w-44 truncate text-slate-800">
                                                        {item.quantity}&times;{" "}
                                                        {item.productName}
                                                    </span>
                                                    <StatusBadge
                                                        status={
                                                            item.fulfillmentStatus
                                                        }
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-900">
                                        {formatCurrency(order.sellerSubtotal)}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            status={order.paymentStatus}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            status={order.orderStatus}
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link to={`/seller/orders/${order._id}`}>
                                            <Button variant="outline" size="sm">
                                                Manage
                                                <ArrowRight
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                <ChevronLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Previous
                            </Button>
                            <span className="text-sm text-slate-600">
                                Page <strong>{pagination.page}</strong> of{" "}
                                <strong>{pagination.pages}</strong>
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= pagination.pages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                                <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
