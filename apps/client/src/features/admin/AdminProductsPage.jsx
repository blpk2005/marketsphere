import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Eye,
    PackageCheck,
    X,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { usePendingProducts, useReviewProduct } from "./useAdmin.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Textarea } from "../../components/ui/Textarea.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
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
import { TableSkeleton } from "../../components/feedback/Skeleton.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminProductsPage() {
    useDocumentTitle("Product Moderation");
    const [page, setPage] = useState(1);
    const [approveTarget, setApproveTarget] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const { data, isLoading, isError, error, refetch } = usePendingProducts({
        page,
        limit: 15,
    });
    const reviewMutation = useReviewProduct();

    const products = data?.products || [];
    const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 };

    const handleApprove = async () => {
        if (!approveTarget) return;
        await reviewMutation.mutateAsync({
            id: approveTarget._id,
            action: "approve",
        });
        setApproveTarget(null);
    };

    const handleRejectSubmit = async (event) => {
        event.preventDefault();
        if (!rejectTarget) return;
        await reviewMutation.mutateAsync({
            id: rejectTarget._id,
            action: "reject",
            rejectionReason: rejectionReason.trim() || undefined,
        });
        setRejectTarget(null);
        setRejectionReason("");
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Product Moderation
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review pending product submissions before publishing them to
                    buyers ({pagination.total} pending)
                </p>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={7} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load pending products"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : products.length === 0 ? (
                <EmptyState
                    icon={PackageCheck}
                    title="No pending products"
                    description="All submitted product listings have been reviewed."
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Seller</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Submitted</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Moderation
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => {
                                const variants = product.variants || [];
                                const prices = variants.map((v) => v.price || 0);
                                const minPrice = prices.length
                                    ? Math.min(...prices)
                                    : 0;

                                return (
                                    <TableRow key={product._id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                                    <ProductImage
                                                        src={
                                                            product.images?.[0]
                                                                ?.url
                                                        }
                                                        alt={product.name}
                                                        className="h-full w-full"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="max-w-xs truncate font-semibold text-slate-900">
                                                        {product.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {product.brand ||
                                                            "No brand"}{" "}
                                                        · {variants.length}{" "}
                                                        {variants.length === 1
                                                            ? "variant"
                                                            : "variants"}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900">
                                            {product.seller?.storeName || "—"}
                                        </TableCell>
                                        <TableCell className="text-slate-600">
                                            {(product.categories?.length
                                                ? product.categories
                                                : product.category
                                                  ? [product.category]
                                                  : []
                                            )
                                                .map((cat) =>
                                                    cat?.approvalStatus ===
                                                    "pending"
                                                        ? `${cat.name} (New)`
                                                        : cat?.name
                                                )
                                                .filter(Boolean)
                                                .join(", ") || "—"}
                                        </TableCell>
                                        <TableCell className="font-semibold text-slate-900">
                                            {formatCurrency(minPrice)}
                                        </TableCell>
                                        <TableCell className="text-slate-500">
                                            {formatDate(product.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge
                                                status={product.status}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    to={`/admin/products/${product._id}`}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Inspect ${product.name}`}
                                                    >
                                                        <Eye
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        setApproveTarget(
                                                            product
                                                        )
                                                    }
                                                >
                                                    <Check
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="danger"
                                                    onClick={() => {
                                                        setRejectTarget(product);
                                                        setRejectionReason("");
                                                    }}
                                                >
                                                    <X
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Reject
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>

                    {pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                <ChevronLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Previous
                            </Button>
                            <span className="text-sm text-slate-600">
                                Page {pagination.page} of{" "}
                                {pagination.totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                                <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    )}
                </>
            )}

            <ConfirmDialog
                isOpen={Boolean(approveTarget)}
                onClose={() => setApproveTarget(null)}
                onConfirm={handleApprove}
                title="Approve product listing?"
                message={`Publishing "${
                    approveTarget?.name || ""
                }" will make it active and visible to all marketplace buyers.`}
                confirmLabel="Approve & Publish"
                variant="primary"
                isLoading={reviewMutation.isPending}
            />

            <Modal
                isOpen={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                title="Reject Product Listing"
                description={rejectTarget?.name || ""}
                size="sm"
            >
                <form onSubmit={handleRejectSubmit} className="space-y-4">
                    <Textarea
                        label="Rejection reason (optional, max 500 chars)"
                        rows={3}
                        maxLength={500}
                        placeholder="Explain what the seller needs to fix before resubmitting..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejectTarget(null)}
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
