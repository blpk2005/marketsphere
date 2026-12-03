import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Archive,
    ChevronLeft,
    ChevronRight,
    Edit3,
    ExternalLink,
    Package,
    Plus,
    Send,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useArchiveSellerProduct,
    useSellerProducts,
    useUpdateSellerProductStatus,
} from "./useSeller.js";
import { formatCurrency, formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Select } from "../../components/ui/Select.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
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

const STATUS_TABS = [
    { value: "", label: "All Statuses" },
    { value: "active", label: "Active" },
    { value: "pending", label: "Pending" },
    { value: "draft", label: "Draft" },
    { value: "rejected", label: "Rejected" },
    { value: "archived", label: "Archived" },
];

export function SellerProductsPage() {
    useDocumentTitle("Seller Products");
    const { sellerProfile } = useAuth();
    const [statusFilter, setStatusFilter] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [archiveTarget, setArchiveTarget] = useState(null);

    const { data, isLoading, isError, error, refetch } = useSellerProducts({
        page,
        limit: 12,
        status: statusFilter || undefined,
    });

    const archiveMutation = useArchiveSellerProduct();
    const updateStatusMutation = useUpdateSellerProductStatus();

    const products = data?.products || [];
    const pagination = data?.pagination || { total: 0, page: 1, totalPages: 1 };

    const filteredProducts = searchQuery.trim()
        ? products.filter((p) =>
              p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
          )
        : products;

    const maxProducts = sellerProfile?.plan?.limits?.maxProducts;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Manage Products
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Create, edit, and monitor approval status of your store
                        listings
                        {maxProducts
                            ? ` · Plan limit: ${maxProducts} non-archived products`
                            : ""}
                    </p>
                </div>

                <Link to="/seller/products/new">
                    <Button>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Create Product
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
                <div className="flex-1">
                    <Input
                        label="Filter current page by name"
                        type="search"
                        placeholder="Type product name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="w-full sm:w-52">
                    <Select
                        label="Status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        {STATUS_TABS.map((tab) => (
                            <option key={tab.value} value={tab.value}>
                                {tab.label}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            {isLoading ? (
                <TableSkeleton rows={6} columns={7} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load your products"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : filteredProducts.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No products found"
                    description={
                        statusFilter || searchQuery
                            ? "No products match the selected filter."
                            : "Create your first product listing to start selling."
                    }
                    action={
                        <Link to="/seller/products/new">
                            <Button>Create Product</Button>
                        </Link>
                    }
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price Range</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredProducts.map((product) => {
                                const variants = product.variants || [];
                                const prices = variants.map((v) => v.price || 0);
                                const minPrice = prices.length
                                    ? Math.min(...prices)
                                    : 0;
                                const maxPrice = prices.length
                                    ? Math.max(...prices)
                                    : 0;
                                const totalStock = variants.reduce(
                                    (sum, v) => sum + (v.stock || 0),
                                    0
                                );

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
                                                        {variants.length}{" "}
                                                        {variants.length === 1
                                                            ? "variant"
                                                            : "variants"}
                                                    </p>
                                                    {product.status ===
                                                        "rejected" &&
                                                        product.rejectionReason && (
                                                            <p className="mt-0.5 text-xs text-red-600">
                                                                Reason:{" "}
                                                                {
                                                                    product.rejectionReason
                                                                }
                                                            </p>
                                                        )}
                                                </div>
                                            </div>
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
                                                        ? `${cat.name} (Pending)`
                                                        : cat?.name
                                                )
                                                .filter(Boolean)
                                                .join(", ") || "—"}
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900">
                                            {minPrice === maxPrice
                                                ? formatCurrency(minPrice)
                                                : `${formatCurrency(
                                                      minPrice
                                                  )} – ${formatCurrency(
                                                      maxPrice
                                                  )}`}
                                        </TableCell>
                                        <TableCell>{totalStock}</TableCell>
                                        <TableCell>
                                            <StatusBadge
                                                status={product.status}
                                            />
                                        </TableCell>
                                        <TableCell className="text-slate-500">
                                            {formatDate(product.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1.5">
                                                {product.status ===
                                                    "active" && (
                                                    <Link
                                                        to={`/products/${product._id}`}
                                                        title="View in marketplace"
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`View ${product.name}`}
                                                        >
                                                            <ExternalLink
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                        </Button>
                                                    </Link>
                                                )}

                                                {(product.status === "draft" ||
                                                    product.status ===
                                                        "rejected" ||
                                                    product.status ===
                                                        "archived") && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={
                                                            updateStatusMutation.isPending
                                                        }
                                                        onClick={() =>
                                                            updateStatusMutation.mutate(
                                                                {
                                                                    id: product._id,
                                                                    status: "pending",
                                                                }
                                                            )
                                                        }
                                                    >
                                                        <Send
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Submit
                                                    </Button>
                                                )}

                                                <Link
                                                    to={`/seller/products/${product._id}/edit`}
                                                >
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <Edit3
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Edit
                                                    </Button>
                                                </Link>

                                                {product.status !==
                                                    "archived" && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Archive ${product.name}`}
                                                        onClick={() =>
                                                            setArchiveTarget(
                                                                product
                                                            )
                                                        }
                                                    >
                                                        <Archive
                                                            className="h-4 w-4 text-red-600"
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                )}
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
                                Page <strong>{pagination.page}</strong> of{" "}
                                <strong>{pagination.totalPages}</strong>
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
                isOpen={Boolean(archiveTarget)}
                onClose={() => setArchiveTarget(null)}
                onConfirm={async () => {
                    if (!archiveTarget) return;
                    await archiveMutation.mutateAsync(archiveTarget._id);
                    setArchiveTarget(null);
                }}
                title="Archive product listing?"
                message={`Archiving "${archiveTarget?.name || ""}" removes it from buyer search and frees a slot in your plan limit.`}
                confirmLabel="Archive Product"
                isLoading={archiveMutation.isPending}
            />
        </div>
    );
}
