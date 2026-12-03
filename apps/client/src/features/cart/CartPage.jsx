import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    AlertTriangle,
    ArrowRight,
    Minus,
    Plus,
    ShoppingCart,
    Trash2,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useCart,
    useClearCart,
    useRemoveCartItem,
    useUpdateCartItem,
} from "./useCart.js";
import { formatCurrency } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function CartPage() {
    useDocumentTitle("Shopping Cart");
    const navigate = useNavigate();
    const { data: cart, isLoading, isError, error, refetch } = useCart();
    const updateItem = useUpdateCartItem();
    const removeItem = useRemoveCartItem();
    const clearCart = useClearCart();
    const [confirmClearOpen, setConfirmClearOpen] = useState(false);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Skeleton className="mb-6 h-8 w-48" />
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                        <Skeleton className="h-44 w-full rounded-2xl" />
                        <Skeleton className="h-44 w-full rounded-2xl" />
                    </div>
                    <div className="lg:col-span-4">
                        <Skeleton className="h-64 w-full rounded-2xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <ErrorState
                    title="Unable to load your cart"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            </div>
        );
    }

    const items = cart?.items || [];

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <EmptyState
                    icon={ShoppingCart}
                    title="Your shopping cart is empty"
                    description="Browse the marketplace to add items from one or more sellers."
                    action={
                        <Link to="/products">
                            <Button>Browse Products</Button>
                        </Link>
                    }
                />
            </div>
        );
    }

    // Group items by seller
    const sellerGroupsMap = new Map();
    let overallSubtotal = 0;
    let totalUnits = 0;
    let hasInvalidItem = false;

    for (const item of items) {
        const product = item.product;
        const variant = product?.variants?.find(
            (v) => String(v._id) === String(item.variantId)
        );
        const sellerId = product?.seller?._id || "unknown";
        const storeName =
            product?.seller?.storeName || "Marketplace Store";

        const isAvailable =
            product?.status === "active" &&
            product?.seller?.status === "approved" &&
            Boolean(variant) &&
            variant.isActive !== false &&
            (variant.stock || 0) >= item.quantity &&
            (variant.stock || 0) > 0;

        if (!isAvailable) {
            hasInvalidItem = true;
        }

        const unitPrice = variant?.price ?? 0;
        const lineTotal = unitPrice * item.quantity;
        overallSubtotal += lineTotal;
        totalUnits += item.quantity;

        if (!sellerGroupsMap.has(sellerId)) {
            sellerGroupsMap.set(sellerId, {
                sellerId,
                storeName,
                storeLogo: product?.seller?.logo || "",
                subtotal: 0,
                entries: [],
            });
        }

        const group = sellerGroupsMap.get(sellerId);
        group.subtotal += lineTotal;
        group.entries.push({
            item,
            product,
            variant,
            unitPrice,
            lineTotal,
            isAvailable,
        });
    }

    const sellerGroups = Array.from(sellerGroupsMap.values());

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Shopping Cart
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {totalUnits} {totalUnits === 1 ? "item" : "items"} across{" "}
                        {sellerGroups.length}{" "}
                        {sellerGroups.length === 1 ? "seller" : "sellers"}
                    </p>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmClearOpen(true)}
                    disabled={clearCart.isPending}
                >
                    <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
                    Clear Cart
                </Button>
            </div>

            {hasInvalidItem && (
                <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                >
                    <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                        aria-hidden="true"
                    />
                    <p>
                        One or more items in your cart have insufficient stock or
                        became unavailable. Please adjust quantities or remove
                        them before checking out.
                    </p>
                </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Grouped Seller Items */}
                <div className="space-y-6 lg:col-span-8">
                    {sellerGroups.map((group) => (
                        <section
                            key={group.sellerId}
                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                        >
                            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                                    <StoreLogo
                                        logo={group.storeLogo}
                                        storeName={group.storeName}
                                        size="sm"
                                    />
                                    <span>Sold by {group.storeName}</span>
                                </div>
                                <span className="text-xs font-medium text-slate-500">
                                    Store subtotal:{" "}
                                    <strong className="text-slate-900">
                                        {formatCurrency(group.subtotal)}
                                    </strong>
                                </span>
                            </div>

                            <ul className="divide-y divide-slate-100">
                                {group.entries.map(
                                    ({
                                        item,
                                        product,
                                        variant,
                                        unitPrice,
                                        lineTotal,
                                        isAvailable,
                                    }) => {
                                        const attrs = Object.entries(
                                            variant?.attributes || {}
                                        );
                                        const maxStock = variant?.stock || 0;
                                        const isMutating =
                                            updateItem.isPending ||
                                            removeItem.isPending;

                                        return (
                                            <li
                                                key={item._id}
                                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                                            >
                                                <Link
                                                    to={`/products/${product._id}`}
                                                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                                                >
                                                    <ProductImage
                                                        src={
                                                            product?.images?.[0]
                                                                ?.url
                                                        }
                                                        alt={product?.name}
                                                        className="h-full w-full"
                                                    />
                                                </Link>

                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <Link
                                                        to={`/products/${product._id}`}
                                                        className="font-semibold text-slate-900 hover:text-blue-600"
                                                    >
                                                        {product?.name}
                                                    </Link>

                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                        {attrs.length > 0 && (
                                                            <span>
                                                                {attrs
                                                                    .map(
                                                                        ([
                                                                            k,
                                                                            v,
                                                                        ]) =>
                                                                            `${k}: ${v}`
                                                                    )
                                                                    .join(" · ")}
                                                            </span>
                                                        )}
                                                        {variant?.sku && (
                                                            <span className="font-mono">
                                                                SKU:{" "}
                                                                {variant.sku}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="text-sm font-medium text-slate-700">
                                                        {formatCurrency(
                                                            unitPrice
                                                        )}{" "}
                                                        each
                                                    </p>

                                                    {!isAvailable && (
                                                        <Badge variant="danger">
                                                            {maxStock === 0
                                                                ? "Out of stock"
                                                                : maxStock <
                                                                    item.quantity
                                                                  ? `Only ${maxStock} left in stock`
                                                                  : "Variant unavailable"}
                                                        </Badge>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                                                    <p className="text-base font-bold text-slate-900">
                                                        {formatCurrency(
                                                            lineTotal
                                                        )}
                                                    </p>

                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                                                            <button
                                                                type="button"
                                                                aria-label={`Decrease quantity of ${product?.name}`}
                                                                disabled={
                                                                    isMutating ||
                                                                    item.quantity <=
                                                                        1
                                                                }
                                                                onClick={() =>
                                                                    updateItem.mutate(
                                                                        {
                                                                            itemId: item._id,
                                                                            quantity:
                                                                                item.quantity -
                                                                                1,
                                                                        }
                                                                    )
                                                                }
                                                                className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                                                            >
                                                                <Minus
                                                                    className="h-3.5 w-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                            <span className="w-9 text-center text-xs font-semibold text-slate-900">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                aria-label={`Increase quantity of ${product?.name}`}
                                                                disabled={
                                                                    isMutating ||
                                                                    item.quantity >=
                                                                        maxStock ||
                                                                    item.quantity >=
                                                                        100
                                                                }
                                                                onClick={() =>
                                                                    updateItem.mutate(
                                                                        {
                                                                            itemId: item._id,
                                                                            quantity:
                                                                                item.quantity +
                                                                                1,
                                                                        }
                                                                    )
                                                                }
                                                                className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                                                            >
                                                                <Plus
                                                                    className="h-3.5 w-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            aria-label={`Remove ${product?.name} from cart`}
                                                            disabled={
                                                                isMutating
                                                            }
                                                            onClick={() =>
                                                                removeItem.mutate(
                                                                    item._id
                                                                )
                                                            }
                                                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                                                        >
                                                            <Trash2
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    }
                                )}
                            </ul>
                        </section>
                    ))}
                </div>

                {/* Order Summary */}
                <aside className="lg:col-span-4">
                    <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Cart Summary
                        </h2>

                        <dl className="mt-4 space-y-3 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <dt>Estimated Subtotal ({totalUnits} items)</dt>
                                <dd className="font-semibold text-slate-900">
                                    {formatCurrency(overallSubtotal)}
                                </dd>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <dt>Shipping &amp; Discounts</dt>
                                <dd className="text-xs text-slate-500">
                                    Confirmed at checkout
                                </dd>
                            </div>
                            <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                                <dt>Estimated Total</dt>
                                <dd>{formatCurrency(overallSubtotal)}</dd>
                            </div>
                        </dl>

                        <p className="mt-3 text-xs text-slate-500">
                            Final item pricing and stock are verified
                            authoritatively by the server during checkout.
                        </p>

                        <Button
                            size="lg"
                            disabled={hasInvalidItem}
                            onClick={() => navigate("/checkout")}
                            className="mt-5 w-full"
                        >
                            Proceed to Checkout
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>

                        <Link
                            to="/products"
                            className="mt-3 block text-center text-xs font-medium text-blue-600 hover:underline"
                        >
                            Continue shopping
                        </Link>
                    </div>
                </aside>
            </div>

            <ConfirmDialog
                isOpen={confirmClearOpen}
                onClose={() => setConfirmClearOpen(false)}
                onConfirm={async () => {
                    await clearCart.mutateAsync();
                    setConfirmClearOpen(false);
                }}
                title="Clear shopping cart?"
                message="This will remove all items from your cart. This action cannot be undone."
                confirmLabel="Clear Cart"
                isLoading={clearCart.isPending}
            />
        </div>
    );
}
