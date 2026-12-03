import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, X } from "lucide-react";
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
                            <strong>{product.category?.name || "—"}</strong> ·
                            Submitted {formatDate(product.createdAt)}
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
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {product.images.map((img, idx) => (
                                <div
                                    key={`${img.url}-${idx}`}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                                >
                                    <ProductImage
                                        src={img.url}
                                        alt={img.alt || product.name}
                                        className="aspect-square w-full"
                                    />
                                </div>
                            ))}
                        </div>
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
