import { Link, useLocation, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle2,
    CreditCard,
    MapPin,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useOrderDetails } from "./useOrders.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function OrderDetailPage() {
    const { id } = useParams();
    const location = useLocation();
    const justPlaced = Boolean(location.state?.justPlaced);

    const { data: order, isLoading, isError, error, refetch } =
        useOrderDetails(id);

    useDocumentTitle(
        order?.orderNumber ? `Order ${order.orderNumber}` : "Order Details"
    );

    if (isLoading) {
        return (
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError || !order) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <ErrorState
                    title="Order not found"
                    message={getApiErrorMessage(
                        error,
                        "Unable to retrieve details for this order."
                    )}
                    onRetry={refetch}
                />
                <div className="mt-6 text-center">
                    <Link to="/orders">
                        <Button variant="outline">Back to My Orders</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const address = order.shippingAddress || {};

    return (
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <div>
                <Link
                    to="/orders"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Order History
                </Link>
            </div>

            {justPlaced && (
                <div
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
                >
                    <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600"
                        aria-hidden="true"
                    />
                    <div>
                        <h2 className="text-base font-semibold">
                            Order {order.orderNumber} submitted
                        </h2>
                        <p className="mt-1 text-sm text-emerald-800">
                            Order status:{" "}
                            <strong className="capitalize">
                                {order.orderStatus}
                            </strong>{" "}
                            · Payment status:{" "}
                            <strong className="capitalize">
                                {order.paymentStatus}
                            </strong>
                            .
                        </p>
                    </div>
                </div>
            )}

            {/* Header Card */}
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
                            Placed on {formatDate(order.createdAt)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-500">Payment</p>
                            <StatusBadge
                                status={order.paymentStatus}
                                className="mt-1"
                            />
                        </div>
                        <div className="text-left sm:text-right">
                            <p className="text-xs text-slate-500">Order Status</p>
                            <StatusBadge
                                status={order.orderStatus}
                                className="mt-1"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Items */}
            <Card>
                <CardHeader>
                    <CardTitle>Order Items ({order.items?.length || 0})</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100 p-0">
                    {(order.items || []).map((item) => {
                        const attrs = Object.entries(
                            item.selectedAttributes || {}
                        );

                        return (
                            <div
                                key={item._id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                            >
                                <Link
                                    to={`/products/${item.product}`}
                                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                                >
                                    <ProductImage
                                        src={item.productImage}
                                        alt={item.productName}
                                        className="h-full w-full"
                                    />
                                </Link>

                                <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            to={`/products/${item.product}`}
                                            className="font-semibold text-slate-900 hover:text-blue-600"
                                        >
                                            {item.productName}
                                        </Link>
                                        <StatusBadge
                                            status={item.fulfillmentStatus}
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                        <span className="font-mono">
                                            SKU: {item.sku}
                                        </span>
                                        {attrs.length > 0 && (
                                            <span>
                                                {attrs
                                                    .map(
                                                        ([k, v]) => `${k}: ${v}`
                                                    )
                                                    .join(" · ")}
                                            </span>
                                        )}
                                        <span className="inline-flex items-center gap-1.5">
                                            <StoreLogo
                                                logo={item.seller?.logo}
                                                storeName={
                                                    item.seller?.storeName ||
                                                    "Store"
                                                }
                                                size="xs"
                                            />
                                            <span>
                                                {item.seller?.storeName ||
                                                    `Store #${String(item.seller?._id || item.seller || "").slice(-6)}`}
                                            </span>
                                        </span>
                                    </div>

                                    <p className="text-xs text-slate-600">
                                        {item.quantity} &times;{" "}
                                        {formatCurrency(item.unitPrice)}
                                    </p>
                                </div>

                                <p className="text-base font-bold text-slate-900">
                                    {formatCurrency(item.lineTotal)}
                                </p>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

            {/* Shipping & Payment Totals */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin
                                className="h-4 w-4 text-slate-500"
                                aria-hidden="true"
                            />
                            Shipping Address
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
                        <p className="pt-1 text-xs text-slate-500">
                            Phone: {address.phone}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard
                                className="h-4 w-4 text-slate-500"
                                aria-hidden="true"
                            />
                            Payment &amp; Totals
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-sm">
                        <div className="flex justify-between text-slate-600">
                            <span>Payment Method</span>
                            <span className="font-medium text-slate-900">
                                {order.paymentMethod === "cod"
                                    ? "Cash on Delivery"
                                    : "Online Payment"}
                            </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                            <span>Subtotal</span>
                            <span className="text-slate-900">
                                {formatCurrency(order.subtotal)}
                            </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                            <span>Shipping Fee</span>
                            <span className="text-slate-900">
                                {formatCurrency(order.shippingFee)}
                            </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                            <span>Discount</span>
                            <span className="text-slate-900">
                                -{formatCurrency(order.discount)}
                            </span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
                            <span>Total Amount</span>
                            <span>{formatCurrency(order.totalAmount)}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
