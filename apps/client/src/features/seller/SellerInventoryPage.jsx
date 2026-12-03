import { useState } from "react";
import { Boxes, Info, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { useAdjustInventory, useSellerProducts } from "./useSeller.js";
import { formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { ProductImage } from "../../components/common/ProductImage.jsx";
import { Badge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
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

export function SellerInventoryPage() {
    useDocumentTitle("Inventory Management");
    const [page, setPage] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [changeValue, setChangeValue] = useState(1);
    const [note, setNote] = useState("");

    const { data, isLoading, isError, error, refetch } = useSellerProducts({
        page,
        limit: 20,
    });
    const adjustMutation = useAdjustInventory();

    const products = data?.products || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1 };

    const variantRows = products.flatMap((product) =>
        (product.variants || []).map((variant) => ({
            productId: product._id,
            productName: product.name,
            productImage: product.images?.[0]?.url,
            variantId: variant._id,
            sku: variant.sku,
            attributes: variant.attributes || {},
            stock: variant.stock || 0,
            isActive: variant.isActive !== false,
            updatedAt: variant.updatedAt || product.updatedAt,
        }))
    );

    const openAdjustModal = (row, defaultChange = 1) => {
        setSelectedVariant(row);
        setChangeValue(defaultChange);
        setNote("");
    };

    const handleAdjustSubmit = async (event) => {
        event.preventDefault();
        if (!selectedVariant) return;

        const parsed = Number(changeValue);
        if (!Number.isInteger(parsed) || parsed === 0) {
            toast.error("Adjustment quantity must be a non-zero integer");
            return;
        }
        if (selectedVariant.stock + parsed < 0) {
            toast.error("Adjustment cannot result in negative stock");
            return;
        }

        await adjustMutation.mutateAsync({
            productId: selectedVariant.productId,
            variantId: selectedVariant.variantId,
            change: parsed,
            note: note.trim(),
        });
        setSelectedVariant(null);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Inventory Management
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Monitor variant stock levels and apply atomic restock or
                    manual adjustments
                </p>
            </div>

            {isLoading ? (
                <TableSkeleton rows={6} columns={6} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load inventory"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : variantRows.length === 0 ? (
                <EmptyState
                    icon={Boxes}
                    title="No product variants found"
                    description="Create products with variants to manage stock levels here."
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Variant / SKU</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Updated</TableHead>
                                <TableHead className="text-right">
                                    Adjust Stock
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {variantRows.map((row) => {
                                const attrs = Object.entries(row.attributes);
                                const stockStatus =
                                    row.stock === 0
                                        ? { label: "Out of stock", variant: "danger" }
                                        : row.stock <= 5
                                          ? { label: "Low stock", variant: "warning" }
                                          : { label: "In stock", variant: "success" };

                                return (
                                    <TableRow
                                        key={`${row.productId}-${row.variantId}`}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                                    <ProductImage
                                                        src={row.productImage}
                                                        alt={row.productName}
                                                        className="h-full w-full"
                                                    />
                                                </div>
                                                <span className="font-medium text-slate-900">
                                                    {row.productName}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-mono text-xs font-semibold text-slate-800">
                                                {row.sku}
                                            </p>
                                            {attrs.length > 0 && (
                                                <p className="text-xs text-slate-500">
                                                    {attrs
                                                        .map(
                                                            ([k, v]) =>
                                                                `${k}: ${v}`
                                                        )
                                                        .join(" · ")}
                                                </p>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-base font-bold text-slate-900">
                                            {row.stock}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={stockStatus.variant}>
                                                {stockStatus.label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-500">
                                            {formatDate(row.updatedAt)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        openAdjustModal(row, 5)
                                                    }
                                                >
                                                    <Plus
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Restock
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={row.stock === 0}
                                                    onClick={() =>
                                                        openAdjustModal(row, -1)
                                                    }
                                                >
                                                    <Minus
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Deduct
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
                                Previous
                            </Button>
                            <span className="text-sm text-slate-600">
                                Page {pagination.page} of {pagination.totalPages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}

            {/* Missing History API Notice */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Inventory adjustments are recorded in the backend{" "}
                    <code>InventoryHistory</code> collection during sales,
                    cancellations, and manual updates, but no{" "}
                    <code>GET /api/seller/inventory/history</code> endpoint is
                    exposed yet to list past adjustment logs.
                </p>
            </div>

            <Modal
                isOpen={Boolean(selectedVariant)}
                onClose={() => setSelectedVariant(null)}
                title="Adjust Variant Stock"
                description={
                    selectedVariant
                        ? `${selectedVariant.productName} · SKU ${selectedVariant.sku} (Current stock: ${selectedVariant.stock})`
                        : ""
                }
                size="sm"
            >
                <form onSubmit={handleAdjustSubmit} className="space-y-4">
                    <Input
                        label="Stock change (positive to add, negative to deduct)"
                        type="number"
                        step="1"
                        required
                        value={changeValue}
                        onChange={(e) => setChangeValue(e.target.value)}
                        hint={
                            selectedVariant
                                ? `Resulting stock: ${
                                      selectedVariant.stock +
                                      (Number(changeValue) || 0)
                                  }`
                                : undefined
                        }
                    />
                    <Input
                        label="Adjustment note"
                        placeholder="e.g. Warehouse restock batch #4"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedVariant(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            isLoading={adjustMutation.isPending}
                        >
                            Confirm Adjustment
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
