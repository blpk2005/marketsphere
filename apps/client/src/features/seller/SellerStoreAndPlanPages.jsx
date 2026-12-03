import { Check, CreditCard, Sparkles, Store, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useChangeSellerPlan,
    useSellerPlans,
    useUpdateSellerProfile,
} from "./useSeller.js";
import { formatCurrency, formatDate, formatNumber } from "../../lib/utils.js";
import { Badge, StatusBadge } from "../../components/ui/Badge.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { uploadService } from "../../services/upload.service.js";
import { Button } from "../../components/ui/Button.jsx";
import { ImageDropzone } from "../../components/common/ImageDropzone.jsx";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../../components/ui/Card.jsx";

export function SellerStorePage() {
    useDocumentTitle("Store Profile");
    const { sellerProfile } = useAuth();
    const updateProfile = useUpdateSellerProfile();
    const address = sellerProfile?.address || {};

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Store Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Storefront details registered on MarketSphere
                    </p>
                </div>
                {sellerProfile?.status && (
                    <StatusBadge status={sellerProfile.status} />
                )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Store
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        {sellerProfile?.storeName || "Store"}
                    </CardTitle>
                    <CardDescription>
                        Slug:{" "}
                        <code className="font-mono">
                            {sellerProfile?.slug || "—"}
                        </code>{" "}
                        · Joined {formatDate(sellerProfile?.joinedAt)}
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <p className="text-xs font-medium text-slate-500">
                            Description
                        </p>
                        <p className="mt-1 text-slate-800">
                            {sellerProfile?.description || "No description set"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Contact Email
                        </p>
                        <p className="mt-1 font-medium text-slate-900">
                            {sellerProfile?.contactEmail || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Contact Phone
                        </p>
                        <p className="mt-1 font-medium text-slate-900">
                            {sellerProfile?.phone || "—"}
                        </p>
                    </div>

                    <div className="sm:col-span-2 space-y-3">
                        <p className="text-xs font-medium text-slate-500">
                            Store Logo
                        </p>
                        {sellerProfile?.logo && (
                            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                <img
                                    src={sellerProfile.logo}
                                    alt={`${sellerProfile.storeName || "Store"} logo`}
                                    className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-slate-800">
                                        Current store logo
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Displayed on your storefront and product
                                        listings
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={updateProfile.isPending}
                                    aria-label="Remove store logo"
                                    onClick={() =>
                                        updateProfile.mutate({ logo: "" })
                                    }
                                >
                                    <Trash2
                                        className="h-4 w-4 text-red-600"
                                        aria-hidden="true"
                                    />
                                </Button>
                            </div>
                        )}

                        <ImageDropzone
                            label="Drag & drop a new store logo, or click to browse"
                            hint="Uploads to Cloudinary and updates your store logo immediately (JPG, PNG, WEBP, AVIF, GIF · max 5 MB)."
                            multiple={false}
                            maxFiles={1}
                            disabled={updateProfile.isPending}
                            onFilesSelected={async ([file], onProgress) => {
                                const uploaded =
                                    await uploadService.uploadSellerLogo(file, {
                                        onProgress,
                                    });
                                await updateProfile.mutateAsync({
                                    logo: uploaded.url,
                                });
                            }}
                        />
                    </div>

                    <div>
                        <p className="text-xs font-medium text-slate-500">
                            Address
                        </p>
                        <p className="mt-1 text-slate-700">
                            {[
                                address.street,
                                address.city,
                                address.state,
                                address.country,
                                address.postalCode,
                            ]
                                .filter(Boolean)
                                .join(", ") || "Not configured"}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export function SellerSubscriptionPage() {
    useDocumentTitle("Subscription & Plans");
    const { sellerProfile } = useAuth();
    const { data: plans = [], isLoading: plansLoading } = useSellerPlans();
    const changePlan = useChangeSellerPlan();
    const currentPlan = sellerProfile?.plan;

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Subscription &amp; Plan
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Manage your marketplace seller tier, product limits, and
                    analytics access
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Current Plan: {currentPlan?.name || "Free"}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Plan Price
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {formatCurrency(currentPlan?.price ?? 0)}
                            <span className="text-xs font-normal text-slate-500">
                                /mo
                            </span>
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Max Products
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {formatNumber(currentPlan?.limits?.maxProducts ?? 0)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Images Per Product
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {formatNumber(
                                currentPlan?.limits?.maxImagesPerProduct ?? 0
                            )}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Store Analytics
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {currentPlan?.features?.analytics
                                ? "Unlocked"
                                : "Locked"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div>
                <h2 className="text-lg font-semibold text-slate-900">
                    Available Seller Plans
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Upgrade or switch your plan anytime. Simulated instant
                    billing activation is enabled for demo evaluation.
                </p>

                {plansLoading ? (
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <Skeleton key={idx} className="h-72 rounded-2xl" />
                        ))}
                    </div>
                ) : (
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {plans.map((tier) => {
                            const isCurrent =
                                String(currentPlan?._id) === String(tier._id) ||
                                currentPlan?.name === tier.name;
                            const isUpgrade =
                                (tier.price ?? 0) > (currentPlan?.price ?? 0);

                            return (
                                <Card
                                    key={tier._id}
                                    className={
                                        isCurrent
                                            ? "border-blue-500 ring-1 ring-blue-500/20"
                                            : undefined
                                    }
                                >
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="flex items-center gap-2">
                                                <Sparkles
                                                    className="h-4 w-4 text-blue-600"
                                                    aria-hidden="true"
                                                />
                                                {tier.name}
                                            </CardTitle>
                                            {isCurrent && (
                                                <Badge variant="info">
                                                    Current Plan
                                                </Badge>
                                            )}
                                        </div>
                                        <CardDescription>
                                            {tier.description ||
                                                "Marketplace seller tier"}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p className="text-3xl font-bold text-slate-900">
                                            {tier.price === 0
                                                ? "Free"
                                                : formatCurrency(tier.price)}
                                            {tier.price > 0 && (
                                                <span className="text-sm font-normal text-slate-500">
                                                    /{tier.billingCycle || "mo"}
                                                </span>
                                            )}
                                        </p>

                                        <ul className="space-y-2 text-sm text-slate-700">
                                            <li className="flex items-center gap-2">
                                                <Check
                                                    className="h-4 w-4 text-emerald-600"
                                                    aria-hidden="true"
                                                />
                                                Up to{" "}
                                                {formatNumber(
                                                    tier.limits?.maxProducts || 0
                                                )}{" "}
                                                non-archived products
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Check
                                                    className="h-4 w-4 text-emerald-600"
                                                    aria-hidden="true"
                                                />
                                                Up to{" "}
                                                {formatNumber(
                                                    tier.limits
                                                        ?.maxImagesPerProduct ||
                                                        0
                                                )}{" "}
                                                images per product
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Check
                                                    className={`h-4 w-4 ${
                                                        tier.features?.analytics
                                                            ? "text-emerald-600"
                                                            : "text-slate-300"
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                <span
                                                    className={
                                                        tier.features?.analytics
                                                            ? ""
                                                            : "text-slate-400"
                                                    }
                                                >
                                                    Store Analytics &amp;
                                                    Conversion Funnels
                                                </span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <Check
                                                    className={`h-4 w-4 ${
                                                        tier.features
                                                            ?.prioritySupport
                                                            ? "text-emerald-600"
                                                            : "text-slate-300"
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                <span
                                                    className={
                                                        tier.features
                                                            ?.prioritySupport
                                                            ? ""
                                                            : "text-slate-400"
                                                    }
                                                >
                                                    Priority Seller Support
                                                </span>
                                            </li>
                                        </ul>

                                        <Button
                                            className="w-full"
                                            variant={
                                                isCurrent
                                                    ? "outline"
                                                    : isUpgrade
                                                      ? "primary"
                                                      : "secondary"
                                            }
                                            disabled={
                                                isCurrent ||
                                                changePlan.isPending
                                            }
                                            isLoading={
                                                changePlan.isPending &&
                                                changePlan.variables ===
                                                    tier._id
                                            }
                                            onClick={() =>
                                                changePlan.mutate(tier._id)
                                            }
                                        >
                                            {isCurrent
                                                ? "Active Plan"
                                                : isUpgrade
                                                  ? `Upgrade to ${tier.name}`
                                                  : `Switch to ${tier.name}`}
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
