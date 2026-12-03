import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Store, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useApplyAsSeller } from "./useSeller.js";
import { uploadService } from "../../services/upload.service.js";
import { getApiErrorMessage, getApiFieldErrors } from "../../lib/api.js";
import { Input } from "../../components/ui/Input.jsx";
import { Textarea } from "../../components/ui/Textarea.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { SellerStatusBanner } from "../../components/common/SellerStatusBanner.jsx";
import { ImageDropzone } from "../../components/common/ImageDropzone.jsx";

const applicationSchema = z.object({
    storeName: z
        .string()
        .trim()
        .min(2, "Store name must be at least 2 characters")
        .max(100, "Store name cannot exceed 100 characters"),
    description: z
        .string()
        .trim()
        .max(1000, "Description cannot exceed 1000 characters")
        .optional()
        .or(z.literal("")),
    logo: z
        .string()
        .trim()
        .url("Enter a valid logo URL")
        .optional()
        .or(z.literal("")),
    contactEmail: z
        .string()
        .trim()
        .email("Enter a valid contact email")
        .optional()
        .or(z.literal("")),
    phone: z
        .string()
        .trim()
        .max(20, "Phone cannot exceed 20 characters")
        .optional()
        .or(z.literal("")),
});

export function SellerApplicationPage() {
    useDocumentTitle("Apply as a Seller");
    const { user, role, sellerProfile } = useAuth();
    const applyMutation = useApplyAsSeller();
    const navigate = useNavigate();
    const [formError, setFormError] = useState("");

    const {
        register,
        handleSubmit,
        setError,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(applicationSchema),
        mode: "onBlur",
        defaultValues: {
            storeName: sellerProfile?.storeName || "",
            description: sellerProfile?.description || "",
            logo: sellerProfile?.logo || "",
            contactEmail: sellerProfile?.contactEmail || user?.email || "",
            phone: sellerProfile?.phone || "",
        },
    });

    const logoUrl = watch("logo");

    useEffect(() => {
        if (sellerProfile) {
            reset({
                storeName: sellerProfile.storeName || "",
                description: sellerProfile.description || "",
                logo: sellerProfile.logo || "",
                contactEmail: sellerProfile.contactEmail || user?.email || "",
                phone: sellerProfile.phone || "",
            });
        }
    }, [sellerProfile, reset, user?.email]);

    if (role === "admin") {
        return <Navigate to="/admin" replace />;
    }

    if (role === "seller" && sellerProfile?.status === "approved") {
        return <Navigate to="/seller/dashboard" replace />;
    }

    if (
        sellerProfile &&
        (sellerProfile.status === "pending" ||
            sellerProfile.status === "suspended")
    ) {
        return <Navigate to="/seller/pending" replace />;
    }

    const onSubmit = async (values) => {
        setFormError("");
        const payload = {
            storeName: values.storeName,
            ...(values.description ? { description: values.description } : {}),
            ...(values.logo ? { logo: values.logo } : {}),
            ...(values.contactEmail
                ? { contactEmail: values.contactEmail }
                : {}),
            ...(values.phone ? { phone: values.phone } : {}),
        };

        try {
            await applyMutation.mutateAsync(payload);
            navigate("/seller/pending", { replace: true });
        } catch (error) {
            const fieldErrors = getApiFieldErrors(error);
            for (const [field, msg] of Object.entries(fieldErrors)) {
                setError(field, { message: msg });
            }
            setFormError(
                getApiErrorMessage(error, "Unable to submit seller application")
            );
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {sellerProfile?.status === "rejected"
                        ? "Re-apply as a Seller"
                        : "Open Your MarketSphere Store"}
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    Submit your store details for administrator review. Approved
                    sellers start automatically on the Free seller plan.
                </p>
            </div>

            {sellerProfile && (
                <SellerStatusBanner sellerProfile={sellerProfile} />
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Store className="h-5 w-5 text-blue-600" aria-hidden="true" />
                        Store Application
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="space-y-5"
                    >
                        {formError && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                            >
                                {formError}
                            </div>
                        )}

                        <Input
                            label="Store name"
                            required
                            placeholder="e.g. Horizon Electronics"
                            hint="A unique storefront slug will be generated automatically."
                            error={errors.storeName?.message}
                            {...register("storeName")}
                        />

                        <Textarea
                            label="Store description"
                            rows={4}
                            placeholder="Describe the products your store offers..."
                            error={errors.description?.message}
                            {...register("description")}
                        />

                        <div className="space-y-3">
                            <p className="text-sm font-medium text-slate-700">
                                Store logo
                            </p>
                            {logoUrl && (
                                <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <img
                                        src={logoUrl}
                                        alt="Store logo preview"
                                        className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-slate-800">
                                            Uploaded store logo
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Ready to display across your
                                            storefront and products
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove store logo"
                                        onClick={() =>
                                            setValue("logo", "", {
                                                shouldValidate: true,
                                            })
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
                                label="Drag & drop your store logo, or click to browse"
                                hint="Uploaded to Cloudinary (JPG, PNG, WEBP, AVIF, GIF · max 5 MB)."
                                multiple={false}
                                maxFiles={1}
                                onFilesSelected={async ([file], onProgress) => {
                                    const uploaded =
                                        await uploadService.uploadSellerLogo(
                                            file,
                                            { onProgress }
                                        );
                                    setValue("logo", uploaded.url, {
                                        shouldValidate: true,
                                    });
                                }}
                            />
                            {errors.logo?.message && (
                                <p role="alert" className="text-xs text-red-600">
                                    {errors.logo.message}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Contact email"
                                type="email"
                                autoComplete="email"
                                placeholder="store@example.com"
                                error={errors.contactEmail?.message}
                                {...register("contactEmail")}
                            />

                            <Input
                                label="Contact phone"
                                type="tel"
                                autoComplete="tel"
                                placeholder="+91 98765 43210"
                                error={errors.phone?.message}
                                {...register("phone")}
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <CheckCircle2
                                    className="h-4 w-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Free plan enrolled on application
                            </div>
                            <Button
                                type="submit"
                                size="lg"
                                isLoading={applyMutation.isPending}
                            >
                                {sellerProfile?.status === "rejected"
                                    ? "Resubmit Application"
                                    : "Submit Application"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
