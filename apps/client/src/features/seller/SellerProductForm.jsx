import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useCategories } from "../products/useProducts.js";
import { Input } from "../../components/ui/Input.jsx";
import { Select } from "../../components/ui/Select.jsx";
import { Textarea } from "../../components/ui/Textarea.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { ProductImage } from "../../components/common/ProductImage.jsx";

const variantFormSchema = z.object({
    _id: z.string().optional(),
    sku: z
        .string()
        .trim()
        .min(2, "SKU must be at least 2 characters")
        .max(50, "SKU cannot exceed 50 characters"),
    price: z.coerce
        .number({ message: "Price must be a number" })
        .nonnegative("Price cannot be negative"),
    compareAtPrice: z
        .union([
            z.literal(""),
            z.coerce
                .number({ message: "Compare-at price must be a number" })
                .nonnegative("Compare-at price cannot be negative"),
        ])
        .optional(),
    stock: z.coerce
        .number({ message: "Stock must be an integer" })
        .int("Stock must be a whole number")
        .nonnegative("Stock cannot be negative"),
    isActive: z.boolean().default(true),
    attributePairs: z
        .array(
            z.object({
                key: z.string().trim(),
                value: z.string().trim(),
            })
        )
        .default([]),
});

const productFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Product name must be at least 2 characters")
        .max(150, "Product name cannot exceed 150 characters"),
    category: z
        .string()
        .regex(/^[a-f\d]{24}$/i, "Select a valid category"),
    brand: z.string().trim().max(100).optional().default(""),
    description: z
        .string()
        .trim()
        .min(10, "Description must be at least 10 characters")
        .max(5000),
    images: z
        .array(
            z.object({
                url: z.string().trim().url("Enter a valid image URL"),
                alt: z.string().trim().max(200).optional().default(""),
            })
        )
        .max(10, "Maximum 10 images allowed"),
    specPairs: z
        .array(
            z.object({
                key: z.string().trim(),
                value: z.string().trim(),
            })
        )
        .default([]),
    variants: z
        .array(variantFormSchema)
        .min(1, "At least one variant is required")
        .refine((variants) => {
            const skus = variants.map((v) => v.sku.toLowerCase());
            return new Set(skus).size === skus.length;
        }, "Variant SKUs must be unique within a product"),
});

const toDefaultValues = (initialProduct) => {
    if (!initialProduct) {
        return {
            name: "",
            category: "",
            brand: "",
            description: "",
            images: [],
            specPairs: [],
            variants: [
                {
                    sku: "",
                    price: 0,
                    compareAtPrice: "",
                    stock: 10,
                    isActive: true,
                    attributePairs: [{ key: "Type", value: "Standard" }],
                },
            ],
        };
    }

    const specPairs = Object.entries(initialProduct.specifications || {}).map(
        ([key, value]) => ({ key, value })
    );

    const variants = (initialProduct.variants || []).map((v) => ({
        _id: v._id,
        sku: v.sku || "",
        price: v.price ?? 0,
        compareAtPrice: v.compareAtPrice ?? "",
        stock: v.stock ?? 0,
        isActive: v.isActive !== false,
        attributePairs: Object.entries(v.attributes || {}).map(
            ([key, value]) => ({ key, value })
        ),
    }));

    return {
        name: initialProduct.name || "",
        category:
            initialProduct.category?._id || initialProduct.category || "",
        brand: initialProduct.brand || "",
        description: initialProduct.description || "",
        images: (initialProduct.images || []).map((img) => ({
            url: img.url || "",
            alt: img.alt || "",
        })),
        specPairs,
        variants,
    };
};

export function SellerProductForm({
    initialProduct = null,
    onSubmitPayload,
    isSubmitting = false,
    serverError = "",
    submitLabel = "Save Product",
}) {
    const { sellerProfile } = useAuth();
    const { data: categories = [] } = useCategories();
    const maxImages = sellerProfile?.plan?.limits?.maxImagesPerProduct || 10;
    const [variantAttrDrafts, setVariantAttrDrafts] = useState({});

    const {
        register,
        control,
        watch,
        setValue,
        getValues,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(productFormSchema),
        mode: "onBlur",
        defaultValues: toDefaultValues(initialProduct),
    });

    const {
        fields: imageFields,
        append: appendImage,
        remove: removeImage,
    } = useFieldArray({ control, name: "images" });

    const {
        fields: specFields,
        append: appendSpec,
        remove: removeSpec,
    } = useFieldArray({ control, name: "specPairs" });

    const {
        fields: variantFields,
        append: appendVariant,
        remove: removeVariant,
    } = useFieldArray({ control, name: "variants" });

    const watchedImages = watch("images");
    const watchedVariants = watch("variants");

    const addVariantAttribute = (variantIndex) => {
        const draft = variantAttrDrafts[variantIndex] || {
            key: "",
            value: "",
        };
        if (!draft.key.trim() || !draft.value.trim()) return;

        const current =
            getValues(`variants.${variantIndex}.attributePairs`) || [];
        setValue(`variants.${variantIndex}.attributePairs`, [
            ...current,
            { key: draft.key.trim(), value: draft.value.trim() },
        ]);
        setVariantAttrDrafts((prev) => ({
            ...prev,
            [variantIndex]: { key: "", value: "" },
        }));
    };

    const removeVariantAttribute = (variantIndex, attrIndex) => {
        const current =
            getValues(`variants.${variantIndex}.attributePairs`) || [];
        setValue(
            `variants.${variantIndex}.attributePairs`,
            current.filter((_, idx) => idx !== attrIndex)
        );
    };

    const handleFormSubmit = (values) => {
        const specifications = Object.fromEntries(
            values.specPairs
                .filter((p) => p.key.trim() && p.value.trim())
                .map((p) => [p.key.trim(), p.value.trim()])
        );

        const variants = values.variants.map((v) => {
            const attributes = Object.fromEntries(
                (v.attributePairs || [])
                    .filter((a) => a.key.trim() && a.value.trim())
                    .map((a) => [a.key.trim(), a.value.trim()])
            );

            return {
                ...(v._id ? { _id: v._id } : {}),
                sku: v.sku.trim(),
                price: Number(v.price),
                ...(v.compareAtPrice !== "" &&
                v.compareAtPrice !== undefined &&
                Number.isFinite(Number(v.compareAtPrice))
                    ? { compareAtPrice: Number(v.compareAtPrice) }
                    : {}),
                stock: Number(v.stock),
                isActive: Boolean(v.isActive),
                attributes,
            };
        });

        onSubmitPayload({
            name: values.name,
            category: values.category,
            brand: values.brand || "",
            description: values.description,
            images: values.images,
            specifications,
            variants,
        });
    };

    return (
        <form
            onSubmit={handleSubmit(handleFormSubmit)}
            noValidate
            className="space-y-6"
        >
            {serverError && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {serverError}
                </div>
            )}

            {/* Core Information */}
            <Card>
                <CardHeader>
                    <CardTitle>Basic Details</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <Input
                        label="Product name"
                        required
                        containerClassName="sm:col-span-2"
                        error={errors.name?.message}
                        {...register("name")}
                    />

                    <Select
                        label="Category"
                        required
                        error={errors.category?.message}
                        {...register("category")}
                    >
                        <option value="">Select a category...</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </Select>

                    <Input
                        label="Brand"
                        placeholder="Optional brand name"
                        error={errors.brand?.message}
                        {...register("brand")}
                    />

                    <Textarea
                        label="Description"
                        required
                        rows={4}
                        containerClassName="sm:col-span-2"
                        error={errors.description?.message}
                        {...register("description")}
                    />
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <div>
                        <CardTitle>
                            Images ({imageFields.length}/{maxImages})
                        </CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={imageFields.length >= maxImages}
                        onClick={() => appendImage({ url: "", alt: "" })}
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Image URL
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    {imageFields.length === 0 && (
                        <p className="text-sm text-slate-500">
                            No images added yet. Add external HTTPS image URLs
                            to show product previews.
                        </p>
                    )}

                    {imageFields.map((field, index) => (
                        <div
                            key={field.id}
                            className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-start"
                        >
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                <ProductImage
                                    src={watchedImages?.[index]?.url}
                                    alt={
                                        watchedImages?.[index]?.alt ||
                                        "Preview"
                                    }
                                    className="h-full w-full"
                                />
                            </div>
                            <div className="grid flex-1 gap-3 sm:grid-cols-2">
                                <Input
                                    label="Image URL"
                                    required
                                    placeholder="https://images.unsplash.com/..."
                                    error={errors.images?.[index]?.url?.message}
                                    {...register(`images.${index}.url`)}
                                />
                                <Input
                                    label="Alt text"
                                    placeholder="Front view of product"
                                    error={errors.images?.[index]?.alt?.message}
                                    {...register(`images.${index}.alt`)}
                                />
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Remove image"
                                onClick={() => removeImage(index)}
                            >
                                <Trash2
                                    className="h-4 w-4 text-red-600"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Specifications */}
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>Specifications</CardTitle>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => appendSpec({ key: "", value: "" })}
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Specification
                    </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                    {specFields.length === 0 ? (
                        <p className="text-sm text-slate-500">
                            Optional technical specs (e.g. Weight: 250g,
                            Material: Cotton).
                        </p>
                    ) : (
                        specFields.map((field, index) => (
                            <div
                                key={field.id}
                                className="flex items-end gap-3"
                            >
                                <Input
                                    label="Property"
                                    placeholder="e.g. Material"
                                    containerClassName="flex-1"
                                    {...register(`specPairs.${index}.key`)}
                                />
                                <Input
                                    label="Value"
                                    placeholder="e.g. 100% Cotton"
                                    containerClassName="flex-1"
                                    {...register(`specPairs.${index}.value`)}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Remove specification"
                                    onClick={() => removeSpec(index)}
                                >
                                    <Trash2
                                        className="h-4 w-4 text-red-600"
                                        aria-hidden="true"
                                    />
                                </Button>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            {/* Variants */}
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <div>
                        <CardTitle>
                            Variants ({variantFields.length})
                        </CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            appendVariant({
                                sku: "",
                                price: 0,
                                compareAtPrice: "",
                                stock: 0,
                                isActive: true,
                                attributePairs: [],
                            })
                        }
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Variant
                    </Button>
                </CardHeader>
                <CardContent className="space-y-5">
                    {errors.variants?.message && (
                        <p role="alert" className="text-sm font-medium text-red-600">
                            {errors.variants.message}
                        </p>
                    )}

                    {variantFields.map((field, index) => {
                        const attrPairs =
                            watchedVariants?.[index]?.attributePairs || [];
                        const draft = variantAttrDrafts[index] || {
                            key: "",
                            value: "",
                        };

                        return (
                            <div
                                key={field.id}
                                className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-slate-900">
                                        Variant #{index + 1}
                                        {field._id ? " (Existing)" : ""}
                                    </p>
                                    {variantFields.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeVariant(index)}
                                        >
                                            <Trash2
                                                className="h-4 w-4 text-red-600"
                                                aria-hidden="true"
                                            />
                                            Remove
                                        </Button>
                                    )}
                                </div>

                                <div className="grid gap-3 sm:grid-cols-4">
                                    <Input
                                        label="SKU"
                                        required
                                        placeholder="SKU-001"
                                        error={
                                            errors.variants?.[index]?.sku
                                                ?.message
                                        }
                                        {...register(`variants.${index}.sku`)}
                                    />
                                    <Input
                                        label="Price (₹)"
                                        type="number"
                                        min="0"
                                        step="1"
                                        required
                                        error={
                                            errors.variants?.[index]?.price
                                                ?.message
                                        }
                                        {...register(
                                            `variants.${index}.price`
                                        )}
                                    />
                                    <Input
                                        label="Compare-at Price"
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="Optional"
                                        error={
                                            errors.variants?.[index]
                                                ?.compareAtPrice?.message
                                        }
                                        {...register(
                                            `variants.${index}.compareAtPrice`
                                        )}
                                    />
                                    <Input
                                        label="Stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        required
                                        error={
                                            errors.variants?.[index]?.stock
                                                ?.message
                                        }
                                        {...register(
                                            `variants.${index}.stock`
                                        )}
                                    />
                                </div>

                                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        className="accent-blue-600"
                                        {...register(
                                            `variants.${index}.isActive`
                                        )}
                                    />
                                    Variant is active for purchase
                                </label>

                                {/* Variant Attributes */}
                                <div className="space-y-2 border-t border-slate-200 pt-3">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Variant Attributes
                                    </p>
                                    {attrPairs.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {attrPairs.map((pair, attrIdx) => (
                                                <span
                                                    key={`${pair.key}-${attrIdx}`}
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-800"
                                                >
                                                    <span>
                                                        {pair.key}: {pair.value}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${pair.key}`}
                                                        onClick={() =>
                                                            removeVariantAttribute(
                                                                index,
                                                                attrIdx
                                                            )
                                                        }
                                                        className="text-slate-400 hover:text-red-600"
                                                    >
                                                        &times;
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex flex-wrap items-end gap-2">
                                        <Input
                                            label="Attribute"
                                            placeholder="e.g. Color"
                                            value={draft.key}
                                            onChange={(e) =>
                                                setVariantAttrDrafts((prev) => ({
                                                    ...prev,
                                                    [index]: {
                                                        ...draft,
                                                        key: e.target.value,
                                                    },
                                                }))
                                            }
                                            containerClassName="w-36"
                                        />
                                        <Input
                                            label="Value"
                                            placeholder="e.g. Black"
                                            value={draft.value}
                                            onChange={(e) =>
                                                setVariantAttrDrafts((prev) => ({
                                                    ...prev,
                                                    [index]: {
                                                        ...draft,
                                                        value: e.target.value,
                                                    },
                                                }))
                                            }
                                            containerClassName="w-36"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="md"
                                            onClick={() =>
                                                addVariantAttribute(index)
                                            }
                                        >
                                            Add Attribute
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
                <Button type="submit" size="lg" isLoading={isSubmitting}>
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}
