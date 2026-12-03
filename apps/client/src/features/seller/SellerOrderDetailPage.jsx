import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, User } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useSellerOrderDetails,
    useUpdateFulfillmentStatus,
} from "./useSeller.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

const ALLOWED_TRANSITIONS = {
    pending: [
        { status: "processing", label: "Mark Processing", variant: "primary" },
        { status: "cancelled", label: "Cancel Item", variant: "danger" },
    ],
    processing: [
        { status: "shipped", label: "Mark Shipped", variant: "primary" },
        { status: "cancelled", label: "Cancel Item", variant: "danger" },
    ],
    shipped: [
        { status: "delivered", label: "Mark Delivered", variant: "primary" },
    ],
    delivered: [],
    cancelled: [],
    returned: [],
};

export function SellerOrderDetailPage() {
    const { id } = useParams();
    const {
        data: order,
        isLoading,
        isError,
        error,
        refetch,
    } = useSellerOrderDetails(id);

    useDocumentTitle(
        order?.orderNumber ? `Order ${order.orderNumber}` : "Seller Order"
    );

    const updateStatusMutation = useUpdateFulfillmentStatus();
    const [pendingTransition, setPendingTransition] = useState(null);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-5xl space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-44 w-full rounded-2xl" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError || !order) {
        return (
            <div className="mx-auto max-w-3xl space-y-4">
                <ErrorState
                    title="Order not found"
                    message={getApiErrorMessage(
                        error,
                        "This order could not be found for your store."
                    )}
                    onRetry={refetch}
                />
                <Link to="/seller/orders">
                    <Button variant="outline">Back to Store Orders</Button>
                </Link>
            </div>
        );
    }

    const address = order.shippingAddress || {};

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <div>
                <Link
                    to="/seller/orders"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Store Orders
                </Link>
            </div>

            <Card>
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Order Number
                        </p>
                        <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900">
                            {order.orderNumber}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Placed on {formatDate(order.createdAt)} · Store
                            Subtotal:{" "}
                            <strong className="text-slate-900">
                                {formatCurrency(order.sellerSubtotal)}
                            </strong>
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <div>
                            <p className="text-xs text-slate-500">Payment</p>
                            <StatusBadge
                                status={order.paymentStatus}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Order</p>
                            <StatusBadge
                                status={order.orderStatus}
                                className="mt-1"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Buyer & Shipping */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User
                                className="h-4 w-4 text-slate-500"
                                aria-hidden="true"
                            />
                            Buyer Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                        <p className="font-semibold text-slate-900">
                            {order.buyer?.name || "Buyer"}
                        </p>
                        <p className="text-slate-600">
                            {order.buyer?.email || "—"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin
                                className="h-4 w-4 text-slate-500"
                                aria-hidden="true"
                            />
                            Shipping Destination
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm text-slate-700">
                        <p className="font-semibold text-slate-900">
                            {address.fullName}
                        </p>
                        <p>{address.street}</p>
                        <p>
                            {address.city}, {address.state} {address.postalCode}
                        </p>
                        <p>{address.country}</p>
                        <p className="text-xs text-slate-500">
                            Phone: {address.phone}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Store Items & Fulfillment Transitions */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Your Store&apos;s Items ({order.items?.length || 0})
                    </CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100 p-0">
                    {(order.items || []).map((item) => {
                        const transitions =
                            ALLOWED_TRANSITIONS[item.fulfillmentStatus] || [];
                        const attrs = Object.entries(
                            item.selectedAttributes || {}
                        );

                        return (
                            <div
                                key={item._id}
                                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                        <ProductImage
                                            src={item.productImage}
                                            alt={item.productName}
                                            className="h-full w-full"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold text-slate-900">
                                                {item.productName}
                                            </p>
                                            <StatusBadge
                                                status={item.fulfillmentStatus}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            <span className="font-mono">
                                                SKU: {item.sku}
                                            </span>
                                            {attrs.length > 0
                                                ? ` · ${attrs
                                                      .map(
                                                          ([k, v]) =>
                                                              `${k}: ${v}`
                                                      )
                                                      .join(", ")}`
                                                : ""}
                                        </p>
                                        <p className="text-xs text-slate-700">
                                            {item.quantity} &times;{" "}
                                            {formatCurrency(item.unitPrice)} ={" "}
                                            <strong>
                                                {formatCurrency(item.lineTotal)}
                                            </strong>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {transitions.length === 0 ? (
                                        <span className="text-xs text-slate-400">
                                            No further transitions
                                        </span>
                                    ) : (
                                        transitions.map((action) => (
                                            <Button
                                                key={action.status}
                                                size="sm"
                                                variant={action.variant}
                                                disabled={
                                                    updateStatusMutation.isPending
                                                }
                                                onClick={() =>
                                                    setPendingTransition({
                                                        orderId: order._id,
                                                        itemId: item._id,
                                                        productName:
                                                            item.productName,
                                                        status: action.status,
                                                        label: action.label,
                                                    })
                                                }
                                            >
                                                {action.label}
                                            </Button>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

            <ConfirmDialog
                isOpen={Boolean(pendingTransition)}
                onClose={() => setPendingTransition(null)}
                onConfirm={async () => {
                    if (!pendingTransition) return;
                    await updateStatusMutation.mutateAsync({
                        orderId: pendingTransition.orderId,
                        itemId: pendingTransition.itemId,
                        status: pendingTransition.status,
                    });
                    setPendingTransition(null);
                }}
                title={pendingTransition?.label || "Update fulfillment status"}
                message={
                    pendingTransition?.status === "cancelled"
                        ? `Cancel "${pendingTransition.productName}"? This will restore variant stock back to your inventory.`
                        : `Change fulfillment status of "${
                              pendingTransition?.productName || ""
                          }" to "${pendingTransition?.status || ""}"?`
                }
                confirmLabel={pendingTransition?.label || "Confirm"}
                variant={
                    pendingTransition?.status === "cancelled"
                        ? "danger"
                        : "primary"
                }
                isLoading={updateStatusMutation.isPending}
            />
        </div>
    );
}
