import { CreditCard, Store, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useUpdateSellerProfile } from "./useSeller.js";
import { uploadService } from "../../services/upload.service.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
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
    const plan = sellerProfile?.plan;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Subscription &amp; Plan
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Your active marketplace seller tier and listing limits
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard
                            className="h-4 w-4 text-blue-600"
                            aria-hidden="true"
                        />
                        Current Plan: {plan?.name || "Free"}
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Plan Price
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {formatCurrency(plan?.price ?? 0)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Max Non-Archived Products
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {plan?.limits?.maxProducts ?? "—"}
                        </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Max Images Per Product
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                            {plan?.limits?.maxImagesPerProduct ?? "—"}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
