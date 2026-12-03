import { Link } from "react-router-dom";
import { ArrowRight, Package } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useOrders } from "./useOrders.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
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

export function OrdersPage() {
    useDocumentTitle("My Orders");
    const { data: orders = [], isLoading, isError, error, refetch } = useOrders();

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Order History
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Track purchases and per-item fulfillment status
                </p>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={6} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load orders"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No orders yet"
                    description="Once you place an order, you can track its payment and fulfillment status here."
                    action={
                        <Link to="/products">
                            <Button>Start Shopping</Button>
                        </Link>
                    }
                />
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead>Order Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => {
                            const itemCount =
                                order.items?.reduce(
                                    (sum, item) => sum + (item.quantity || 0),
                                    0
                                ) || 0;

                            return (
                                <TableRow key={order._id}>
                                    <TableCell className="font-mono font-semibold text-slate-900">
                                        {order.orderNumber}
                                    </TableCell>
                                    <TableCell className="text-slate-600">
                                        {formatDate(order.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        {itemCount}{" "}
                                        {itemCount === 1 ? "item" : "items"}
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-900">
                                        {formatCurrency(order.totalAmount)}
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
                                        <Link to={`/orders/${order._id}`}>
                                            <Button variant="outline" size="sm">
                                                View Details
                                                <ArrowRight
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            )}
        </div>
    );
}
