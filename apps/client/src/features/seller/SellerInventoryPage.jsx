import { useState } from "react";
import { Boxes, History, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdjustInventory,
    useSellerInventoryHistory,
    useSellerProducts,
} from "./useSeller.js";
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

const CHANGE_TYPE_BADGES = {
    initial_stock: { label: "Initial Stock", variant: "info" },
    restock: { label: "Restock", variant: "success" },
    sale: { label: "Sale", variant: "neutral" },
    cancellation: { label: "Cancellation", variant: "warning" },
    return: { label: "Return", variant: "purple" },
    manual_adjustment: { label: "Manual Adjustment", variant: "info" },
};

export function SellerInventoryPage() {
    useDocumentTitle("Inventory Management");
    const [activeTab, setActiveTab] = useState("levels");
    const [page, setPage] = useState(1);
    const [historyPage, setHistoryPage] = useState(1);
    const [historyTypeFilter, setHistoryTypeFilter] = useState("");
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [changeValue, setChangeValue] = useState(1);
    const [note, setNote] = useState("");

    const { data, isLoading, isError, error, refetch } = useSellerProducts({
        page,
        limit: 20,
    });
    const {
        data: historyData,
        isLoading: historyLoading,
        isError: historyIsError,
        error: historyError,
        refetch: refetchHistory,
    } = useSellerInventoryHistory(
        { page: historyPage, limit: 20, changeType: historyTypeFilter },
        { enabled: activeTab === "history" }
    );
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
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Inventory Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor variant stock levels, apply atomic adjustments,
                        and audit stock history
                    </p>
                </div>

                <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                    <button
                        type="button"
                        onClick={() => setActiveTab("levels")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                            activeTab === "levels"
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <Boxes className="h-4 w-4" aria-hidden="true" />
                        Stock Levels
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("history")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                            activeTab === "history"
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <History className="h-4 w-4" aria-hidden="true" />
                        Stock History
                    </button>
                </div>
            </div>

            {activeTab === "history" ? (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                            <span>Event type:</span>
                            <select
                                value={historyTypeFilter}
                                onChange={(e) => {
                                    setHistoryTypeFilter(e.target.value);
                                    setHistoryPage(1);
                                }}
                                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                            >
                                <option value="">All events</option>
                                <option value="restock">Restock</option>
                                <option value="sale">Sale</option>
                                <option value="cancellation">
                                    Cancellation
                                </option>
                                <option value="return">Return</option>
                                <option value="manual_adjustment">
                                    Manual Adjustment
                                </option>
                                <option value="initial_stock">
                                    Initial Stock
                                </option>
                            </select>
                        </label>
                    </div>

                    {historyLoading ? (
                        <TableSkeleton rows={6} columns={7} />
                    ) : historyIsError ? (
                        <ErrorState
                            title="Unable to load stock history"
                            message={getApiErrorMessage(historyError)}
                            onRetry={refetchHistory}
                        />
                    ) : (historyData?.history || []).length === 0 ? (
                        <EmptyState
                            icon={History}
                            title="No stock history entries yet"
                            description="Inventory deductions from orders, cancellations, and manual restocks appear here."
                        />
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Change</TableHead>
                                        <TableHead>Before → After</TableHead>
                                        <TableHead>Note</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(historyData?.history || []).map((entry) => {
                                        const typeCfg =
                                            CHANGE_TYPE_BADGES[
                                                entry.changeType
                                            ] || {
                                                label: entry.changeType,
                                                variant: "neutral",
                                            };
                                        const positive =
                                            entry.changedQuantity > 0;

                                        return (
                                            <TableRow key={entry._id}>
                                                <TableCell className="text-xs text-slate-500">
                                                    {formatDate(
                                                        entry.createdAt
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-medium text-slate-900">
                                                    {entry.productName}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs text-slate-700">
                                                    {entry.sku}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            typeCfg.variant
                                                        }
                                                    >
                                                        {typeCfg.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell
                                                    className={`font-mono font-semibold ${
                                                        positive
                                                            ? "text-emerald-600"
                                                            : "text-red-600"
                                                    }`}
                                                >
                                                    {positive
                                                        ? `+${entry.changedQuantity}`
                                                        : entry.changedQuantity}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs text-slate-700">
                                                    {entry.previousStock} →{" "}
                                                    {entry.newStock}
                                                </TableCell>
                                                <TableCell className="max-w-xs truncate text-xs text-slate-600">
                                                    {entry.note || "—"}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>

                            {(historyData?.pagination?.totalPages || 1) > 1 && (
                                <div className="flex items-center justify-between pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={historyPage <= 1}
                                        onClick={() =>
                                            setHistoryPage((p) => p - 1)
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm text-slate-600">
                                        Page{" "}
                                        {historyData?.pagination?.page || 1} of{" "}
                                        {historyData?.pagination?.totalPages ||
                                            1}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            historyPage >=
                                            (historyData?.pagination
                                                ?.totalPages || 1)
                                        }
                                        onClick={() =>
                                            setHistoryPage((p) => p + 1)
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            ) : isLoading ? (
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
