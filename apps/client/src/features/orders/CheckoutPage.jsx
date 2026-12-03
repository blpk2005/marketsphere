import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    AlertCircle,
    CreditCard,
    Lock,
    ShoppingCart,
    Store,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { useCart } from "../cart/useCart.js";
import { useCheckout } from "./useOrders.js";
import { createIdempotencyKey, formatCurrency } from "../../lib/utils.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { Input } from "../../components/ui/Input.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";

const shippingSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100),
    phone: z
        .string()
        .trim()
        .min(7, "Enter a valid phone number")
        .max(20),
    street: z
        .string()
        .trim()
        .min(3, "Street address is required")
        .max(200),
    city: z.string().trim().min(2, "City is required").max(100),
    state: z.string().trim().min(2, "State is required").max(100),
    postalCode: z
        .string()
        .trim()
        .min(3, "Postal code is required")
        .max(15),
    country: z.string().trim().min(2, "Country is required").max(100),
});

export function CheckoutPage() {
    useDocumentTitle("Checkout");
    const { user } = useAuth();
    const { track } = useAnalytics();
    const navigate = useNavigate();

    const { data: cart, isLoading: cartLoading } = useCart();
    const checkoutMutation = useCheckout();
    const [checkoutError, setCheckoutError] = useState("");
    const trackedCheckoutRef = useRef(false);

    // Preserve a single idempotency key per cart composition to prevent duplicate orders on retries.
    const items = cart?.items || [];
    const cartSignature = items
        .map((i) => `${i.product?._id}:${i.variantId}:${i.quantity}`)
        .join("|");
    const idempotencyRef = useRef({ signature: "", key: createIdempotencyKey() });
    if (idempotencyRef.current.signature !== cartSignature) {
        idempotencyRef.current = {
            signature: cartSignature,
            key: createIdempotencyKey(),
        };
    }

    useEffect(() => {
        if (items.length > 0 && !trackedCheckoutRef.current) {
            trackedCheckoutRef.current = true;
            track({
                eventType: "checkout_started",
                metadata: { itemCount: items.length },
            });
        }
    }, [items.length, track]);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(shippingSchema),
        mode: "onBlur",
        defaultValues: {
            fullName: user?.name || "",
            phone: "",
            street: "",
            city: "",
            state: "",
            postalCode: "",
            country: "India",
        },
    });

    if (cartLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid gap-8 lg:grid-cols-12">
                    <Skeleton className="h-96 rounded-2xl lg:col-span-7" />
                    <Skeleton className="h-80 rounded-2xl lg:col-span-5" />
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <EmptyState
                    icon={ShoppingCart}
                    title="Nothing to checkout"
                    description="Your cart is empty. Add products before proceeding to checkout."
                    action={
                        <Link to="/products">
                            <Button>Browse Marketplace</Button>
                        </Link>
                    }
                />
            </div>
        );
    }

    let estimatedSubtotal = 0;
    const summaryItems = items.map((item) => {
        const variant = item.product?.variants?.find(
            (v) => String(v._id) === String(item.variantId)
        );
        const unitPrice = variant?.price ?? 0;
        const lineTotal = unitPrice * item.quantity;
        estimatedSubtotal += lineTotal;
        return { item, variant, unitPrice, lineTotal };
    });

    const onSubmit = async (shippingAddress) => {
        setCheckoutError("");
        try {
            const order = await checkoutMutation.mutateAsync({
                shippingAddress,
                idempotencyKey: idempotencyRef.current.key,
            });
            navigate(`/orders/${order._id}`, {
                replace: true,
                state: { justPlaced: true },
            });
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, msg] of Object.entries(fieldErrors)) {
                setError(field, { message: msg });
            }
            setCheckoutError(
                getApiErrorMessage(
                    error,
                    "Checkout failed. Please review your cart and try again."
                )
            );
        }
    };

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Checkout
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Enter your shipping details to place your order
                </p>
            </div>

            {checkoutError && (
                <div
                    role="alert"
                    className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                            aria-hidden="true"
                        />
                        <span>{checkoutError}</span>
                    </div>
                    <Link to="/cart" className="shrink-0">
                        <Button variant="outline" size="sm">
                            Return to Cart
                        </Button>
                    </Link>
                </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Shipping & Payment Form */}
                <div className="space-y-6 lg:col-span-7">
                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping Address</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                id="checkout-form"
                                onSubmit={handleSubmit(onSubmit)}
                                noValidate
                                className="grid gap-4 sm:grid-cols-2"
                            >
                                <Input
                                    label="Full name"
                                    required
                                    autoComplete="name"
                                    containerClassName="sm:col-span-1"
                                    error={errors.fullName?.message}
                                    {...register("fullName")}
                                />

                                <Input
                                    label="Phone number"
                                    type="tel"
                                    required
                                    autoComplete="tel"
                                    containerClassName="sm:col-span-1"
                                    error={errors.phone?.message}
                                    {...register("phone")}
                                />

                                <Input
                                    label="Street address"
                                    required
                                    autoComplete="street-address"
                                    containerClassName="sm:col-span-2"
                                    error={errors.street?.message}
                                    {...register("street")}
                                />

                                <Input
                                    label="City"
                                    required
                                    autoComplete="address-level2"
                                    error={errors.city?.message}
                                    {...register("city")}
                                />

                                <Input
                                    label="State / Province"
                                    required
                                    autoComplete="address-level1"
                                    error={errors.state?.message}
                                    {...register("state")}
                                />

                                <Input
                                    label="Postal code"
                                    required
                                    autoComplete="postal-code"
                                    error={errors.postalCode?.message}
                                    {...register("postalCode")}
                                />

                                <Input
                                    label="Country"
                                    required
                                    autoComplete="country-name"
                                    error={errors.country?.message}
                                    {...register("country")}
                                />
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                                <CreditCard
                                    className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
                                    aria-hidden="true"
                                />
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Simulated Marketplace Payment
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                        The backend currently processes orders
                                        using its simulated payment mode. Final
                                        payment status is set and verified by
                                        the server upon submission.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Order Summary */}
                <aside className="lg:col-span-5">
                    <Card className="sticky top-28">
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto pr-1">
                                {summaryItems.map(
                                    ({ item, variant, lineTotal }) => (
                                        <li
                                            key={item._id}
                                            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                                        >
                                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                                <ProductImage
                                                    src={
                                                        item.product
                                                            ?.images?.[0]?.url
                                                    }
                                                    alt={item.product?.name}
                                                    className="h-full w-full"
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-slate-900">
                                                    {item.product?.name}
                                                </p>
                                                <p className="flex items-center gap-1 text-xs text-slate-500">
                                                    <Store
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    {item.product?.seller
                                                        ?.storeName ||
                                                        "Store"}{" "}
                                                    · Qty {item.quantity}
                                                    {variant?.sku
                                                        ? ` · ${variant.sku}`
                                                        : ""}
                                                </p>
                                            </div>
                                            <span className="text-sm font-semibold text-slate-900">
                                                {formatCurrency(lineTotal)}
                                            </span>
                                        </li>
                                    )
                                )}
                            </ul>

                            <dl className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                                <div className="flex justify-between text-slate-600">
                                    <dt>Subtotal</dt>
                                    <dd className="font-medium text-slate-900">
                                        {formatCurrency(estimatedSubtotal)}
                                    </dd>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <dt>Shipping Fee</dt>
                                    <dd className="text-slate-900">₹0</dd>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <dt>Discount</dt>
                                    <dd className="text-slate-900">₹0</dd>
                                </div>
                                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                                    <dt>Estimated Total</dt>
                                    <dd>{formatCurrency(estimatedSubtotal)}</dd>
                                </div>
                            </dl>

                            <Button
                                type="submit"
                                form="checkout-form"
                                size="lg"
                                isLoading={checkoutMutation.isPending}
                                disabled={checkoutMutation.isPending}
                                className="w-full"
                            >
                                <Lock className="h-4 w-4" aria-hidden="true" />
                                Place Order
                            </Button>

                            <p className="text-center text-xs text-slate-500">
                                Protected by idempotent checkout submission.
                            </p>
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </div>
    );
}
