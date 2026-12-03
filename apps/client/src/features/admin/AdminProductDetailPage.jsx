import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdminProductById, useReviewProduct } from "./useAdmin.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Textarea } from "../../components/ui/Textarea.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { Modal } from "../../components/ui/Modal.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/Table.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        data: product,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminProductById(id);

    useDocumentTitle(product?.name || "Inspect Product");

    const reviewMutation = useReviewProduct();
    const [confirmApprove, setConfirmApprove] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [activeImageIdx, setActiveImageIdx] = useState(0);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-5xl space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError || !product) {
        return (
            <div className="mx-auto max-w-3xl space-y-4">
                <ErrorState
                    title="Product not found"
                    message={getApiErrorMessage(
                        error,
                        "Unable to find this product."
                    )}
                    onRetry={refetch}
                />
                <Link to="/admin/products">
                    <Button variant="outline">Back to Product Moderation</Button>
                </Link>
            </div>
        );
    }

    const specs = Object.entries(product.specifications || {});

    const handleApprove = async () => {
        await reviewMutation.mutateAsync({ id: product._id, action: "approve" });
        setConfirmApprove(false);
        navigate("/admin/products");
    };

    const handleReject = async (event) => {
        event.preventDefault();
        await reviewMutation.mutateAsync({
            id: product._id,
            action: "reject",
            rejectionReason: rejectionReason.trim() || undefined,
        });
        setRejectOpen(false);
        navigate("/admin/products");
    };

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <div>
                <Link
                    to="/admin/products"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Product Moderation
                </Link>
            </div>

            <Card>
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-900">
                                {product.name}
                            </h1>
                            <StatusBadge status={product.status} />
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            Seller:{" "}
                            <strong>
                                {product.seller?.storeName || "—"}
                            </strong>{" "}
                            · Category:{" "}
                            <strong>
                                {(product.categories?.length
                                    ? product.categories
                                    : product.category
                                      ? [product.category]
                                      : []
                                )
                                    .map((cat) =>
                                        cat?.approvalStatus === "pending"
                                            ? `${cat.name} (New - will approve on product approval)`
                                            : cat?.name
                                    )
                                    .filter(Boolean)
                                    .join(", ") || "—"}
                            </strong>{" "}
                            · Submitted {formatDate(product.createdAt)}
                        </p>
                    </div>

                    {product.status === "pending" && (
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                onClick={() => setConfirmApprove(true)}
                            >
                                <Check
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Approve
                            </Button>
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={() => setRejectOpen(true)}
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                                Reject
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Images */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Images ({product.images?.length || 0})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {!product.images?.length ? (
                        <p className="text-sm text-slate-500">
                            No images provided.
                        </p>
                    ) : (
                        (() => {
                            const imgs = product.images;
                            const safeIdx = activeImageIdx % imgs.length;
                            const current = imgs[safeIdx];
                            return (
                                <div className="space-y-4">
                                    <div className="relative mx-auto max-w-md overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                        {imgs.length > 1 && (
                                            <div className="pointer-events-none absolute inset-x-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveImageIdx(
                                                            (prev) =>
                                                                (prev -
                                                                    1 +
                                                                    imgs.length) %
                                                                imgs.length
                                                        )
                                                    }
                                                    aria-label="Previous product image"
                                                    className="pointer-events-auto flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow-sm hover:bg-white hover:text-blue-600"
                                                >
                                                    <ChevronLeft
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveImageIdx(
                                                            (prev) =>
                                                                (prev + 1) %
                                                                imgs.length
                                                        )
                                                    }
                                                    aria-label="Next product image"
                                                    className="pointer-events-auto flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-slate-300 bg-white/95 text-slate-800 shadow-sm hover:bg-white hover:text-blue-600"
                                                >
                                                    <ChevronRight
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        )}
                                        <ProductImage
                                            src={current?.url}
                                            alt={current?.alt || product.name}
                                            className="aspect-square w-full"
                                        />
                                        {imgs.length > 1 && (
                                            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white">
                                                {safeIdx + 1} / {imgs.length}
                                            </span>
                                        )}
                                    </div>

                                    {imgs.length > 1 && (
                                        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                                            {imgs.map((img, idx) => (
                                                <button
                                                    key={`${img.url}-${idx}`}
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveImageIdx(idx)
                                                    }
                                                    aria-label={`View image ${idx + 1}`}
                                                    aria-current={
                                                        safeIdx === idx
                                                            ? "true"
                                                            : undefined
                                                    }
                                                    className={`overflow-hidden rounded-lg border-2 bg-slate-50 transition-all ${
                                                        safeIdx === idx
                                                            ? "border-blue-600 ring-2 ring-blue-600/30"
                                                            : "border-slate-200 hover:border-slate-300"
                                                    }`}
                                                >
                                                    <ProductImage
                                                        src={img.url}
                                                        alt={
                                                            img.alt ||
                                                            product.name
                                                        }
                                                        className="aspect-square w-full"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })()
                    )}
                </CardContent>
            </Card>

            {/* Description & Specifications */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Description</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                        {product.description}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Specifications</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {specs.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                None specified.
                            </p>
                        ) : (
                            <dl className="divide-y divide-slate-100 text-sm">
                                {specs.map(([k, v]) => (
                                    <div
                                        key={k}
                                        className="flex justify-between gap-4 py-2"
                                    >
                                        <dt className="text-slate-500">{k}</dt>
                                        <dd className="font-medium text-slate-900">
                                            {v}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Variants */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Variants ({product.variants?.length || 0})
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>SKU</TableHead>
                                <TableHead>Attributes</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Compare-at</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Active</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(product.variants || []).map((v) => (
                                <TableRow key={v._id}>
                                    <TableCell className="font-mono font-semibold text-slate-900">
                                        {v.sku}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {Object.entries(v.attributes || {})
                                            .map(([k, val]) => `${k}: ${val}`)
                                            .join(" · ") || "—"}
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-900">
                                        {formatCurrency(v.price)}
                                    </TableCell>
                                    <TableCell className="text-slate-500">
                                        {v.compareAtPrice !== undefined
                                            ? formatCurrency(v.compareAtPrice)
                                            : "—"}
                                    </TableCell>
                                    <TableCell>{v.stock}</TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            status={
                                                v.isActive === false
                                                    ? "archived"
                                                    : "active"
                                            }
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <ConfirmDialog
                isOpen={confirmApprove}
                onClose={() => setConfirmApprove(false)}
                onConfirm={handleApprove}
                title="Approve product listing?"
                message={`Publish "${product.name}" to the marketplace?`}
                confirmLabel="Approve & Publish"
                variant="primary"
                isLoading={reviewMutation.isPending}
            />

            <Modal
                isOpen={rejectOpen}
                onClose={() => setRejectOpen(false)}
                title="Reject Product Listing"
                description={product.name}
                size="sm"
            >
                <form onSubmit={handleReject} className="space-y-4">
                    <Textarea
                        label="Rejection reason (optional)"
                        rows={3}
                        maxLength={500}
                        placeholder="Provide clear feedback for the seller..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejectOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="danger"
                            isLoading={reviewMutation.isPending}
                        >
                            Reject Listing
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
