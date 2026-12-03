import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Eye,
    PauseCircle,
    PlayCircle,
    Store,
    X,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdminSellers,
    useReviewSellerApplication,
    useSellerApplications,
    useUpdateSellerStatus,
} from "./useAdmin.js";
import { formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Select } from "../../components/ui/Select.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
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

export function AdminSellersPage() {
    useDocumentTitle("Seller Management");
    const [tab, setTab] = useState("applications");
    const [statusFilter, setStatusFilter] = useState("");
    const [appPage, setAppPage] = useState(1);
    const [sellerPage, setSellerPage] = useState(1);

    const [confirmAction, setConfirmAction] = useState(null);

    const {
        data: appsData,
        isLoading: appsLoading,
        isError: appsError,
        error: appsErrObj,
        refetch: refetchApps,
    } = useSellerApplications({ page: appPage, limit: 15 });

    const {
        data: sellersData,
        isLoading: sellersLoading,
        isError: sellersError,
        error: sellersErrObj,
        refetch: refetchSellers,
    } = useAdminSellers({
        page: sellerPage,
        limit: 15,
        status: statusFilter || undefined,
    });

    const reviewAppMutation = useReviewSellerApplication();
    const updateStatusMutation = useUpdateSellerStatus();

    const applications = appsData?.sellers || [];
    const appPagination = appsData?.pagination || {
        total: 0,
        page: 1,
        totalPages: 1,
    };

    const sellers = sellersData?.sellers || [];
    const sellerPagination = sellersData?.pagination || {
        total: 0,
        page: 1,
        totalPages: 1,
    };

    const handleConfirm = async () => {
        if (!confirmAction) return;
        if (confirmAction.type === "review") {
            await reviewAppMutation.mutateAsync({
                id: confirmAction.seller._id,
                action: confirmAction.action,
            });
        } else if (confirmAction.type === "status") {
            await updateStatusMutation.mutateAsync({
                id: confirmAction.seller._id,
                status: confirmAction.nextStatus,
            });
        }
        setConfirmAction(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Seller Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Review pending storefront applications and moderate
                        active sellers
                    </p>
                </div>

                {/* Tab Switcher */}
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                    <button
                        type="button"
                        onClick={() => setTab("applications")}
                        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                            tab === "applications"
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        Pending Applications ({appPagination.total})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab("all")}
                        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                            tab === "all"
                                ? "bg-slate-900 text-white"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        All Sellers ({sellerPagination.total})
                    </button>
                </div>
            </div>

            {tab === "applications" ? (
                appsLoading ? (
                    <TableSkeleton rows={5} columns={6} />
                ) : appsError ? (
                    <ErrorState
                        title="Unable to load seller applications"
                        message={getApiErrorMessage(appsErrObj)}
                        onRetry={refetchApps}
                    />
                ) : applications.length === 0 ? (
                    <EmptyState
                        icon={Store}
                        title="No pending applications"
                        description="All seller onboarding applications have been reviewed."
                    />
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Store</TableHead>
                                    <TableHead>Applicant</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Applied On</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {applications.map((seller) => (
                                    <TableRow key={seller._id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2.5">
                                                <StoreLogo
                                                    logo={seller.logo}
                                                    storeName={seller.storeName}
                                                    size="sm"
                                                />
                                                <div>
                                                    <p className="font-semibold text-slate-900">
                                                        {seller.storeName}
                                                    </p>
                                                    <p className="font-mono text-xs text-slate-500">
                                                        {seller.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium text-slate-900">
                                                {seller.user?.name || "—"}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {seller.user?.email || "—"}
                                            </p>
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-600">
                                            <p>{seller.contactEmail || "—"}</p>
                                            <p>{seller.phone || "—"}</p>
                                        </TableCell>
                                        <TableCell className="text-slate-500">
                                            {formatDate(seller.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={seller.status} />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    to={`/admin/sellers/${seller._id}`}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`View ${seller.storeName}`}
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
                                                        setConfirmAction({
                                                            type: "review",
                                                            action: "approve",
                                                            seller,
                                                        })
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
                                                    onClick={() =>
                                                        setConfirmAction({
                                                            type: "review",
                                                            action: "reject",
                                                            seller,
                                                        })
                                                    }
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
                                ))}
                            </TableBody>
                        </Table>

                        {appPagination.totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={appPage <= 1}
                                    onClick={() => setAppPage((p) => p - 1)}
                                >
                                    <ChevronLeft
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Previous
                                </Button>
                                <span className="text-sm text-slate-600">
                                    Page {appPagination.page} of{" "}
                                    {appPagination.totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        appPage >= appPagination.totalPages
                                    }
                                    onClick={() => setAppPage((p) => p + 1)}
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
                )
            ) : (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <div className="w-52">
                            <Select
                                aria-label="Filter sellers by status"
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setSellerPage(1);
                                }}
                            >
                                <option value="">All Statuses</option>
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="suspended">Suspended</option>
                                <option value="rejected">Rejected</option>
                            </Select>
                        </div>
                    </div>

                    {sellersLoading ? (
                        <TableSkeleton rows={6} columns={6} />
                    ) : sellersError ? (
                        <ErrorState
                            title="Unable to load sellers"
                            message={getApiErrorMessage(sellersErrObj)}
                            onRetry={refetchSellers}
                        />
                    ) : sellers.length === 0 ? (
                        <EmptyState
                            icon={Store}
                            title="No sellers found"
                            description="No stores match the selected status filter."
                        />
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Store</TableHead>
                                        <TableHead>Owner</TableHead>
                                        <TableHead>Plan</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sellers.map((seller) => (
                                        <TableRow key={seller._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-2.5">
                                                    <StoreLogo
                                                        logo={seller.logo}
                                                        storeName={
                                                            seller.storeName
                                                        }
                                                        size="sm"
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-slate-900">
                                                            {seller.storeName}
                                                        </p>
                                                        <p className="font-mono text-xs text-slate-500">
                                                            {seller.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <p className="font-medium text-slate-900">
                                                    {seller.user?.name || "—"}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {seller.user?.email || "—"}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                {seller.plan?.name || "Free"}
                                            </TableCell>
                                            <TableCell className="text-slate-500">
                                                {formatDate(seller.joinedAt)}
                                            </TableCell>
                                            <TableCell>
                                                <StatusBadge
                                                    status={seller.status}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        to={`/admin/sellers/${seller._id}`}
                                                    >
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            Details
                                                        </Button>
                                                    </Link>
                                                    {seller.status ===
                                                        "approved" && (
                                                        <Button
                                                            variant="danger"
                                                            size="sm"
                                                            onClick={() =>
                                                                setConfirmAction(
                                                                    {
                                                                        type: "status",
                                                                        nextStatus:
                                                                            "suspended",
                                                                        seller,
                                                                    }
                                                                )
                                                            }
                                                        >
                                                            <PauseCircle
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Suspend
                                                        </Button>
                                                    )}
                                                    {seller.status ===
                                                        "suspended" && (
                                                        <Button
                                                            size="sm"
                                                            onClick={() =>
                                                                setConfirmAction(
                                                                    {
                                                                        type: "status",
                                                                        nextStatus:
                                                                            "approved",
                                                                        seller,
                                                                    }
                                                                )
                                                            }
                                                        >
                                                            <PlayCircle
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Reactivate
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {sellerPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={sellerPage <= 1}
                                        onClick={() =>
                                            setSellerPage((p) => p - 1)
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm text-slate-600">
                                        Page {sellerPagination.page} of{" "}
                                        {sellerPagination.totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            sellerPage >=
                                            sellerPagination.totalPages
                                        }
                                        onClick={() =>
                                            setSellerPage((p) => p + 1)
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            <ConfirmDialog
                isOpen={Boolean(confirmAction)}
                onClose={() => setConfirmAction(null)}
                onConfirm={handleConfirm}
                title={
                    confirmAction?.type === "review"
                        ? confirmAction.action === "approve"
                            ? `Approve ${confirmAction.seller.storeName}?`
                            : `Reject ${confirmAction.seller.storeName}?`
                        : confirmAction?.nextStatus === "suspended"
                          ? `Suspend ${confirmAction?.seller.storeName}?`
                          : `Reactivate ${confirmAction?.seller.storeName}?`
                }
                message={
                    confirmAction?.type === "review"
                        ? confirmAction.action === "approve"
                            ? "This will approve the store and promote the user account role to seller."
                            : "This will mark the seller application as rejected. The user remains a buyer and may re-apply."
                        : confirmAction?.nextStatus === "suspended"
                          ? "Suspending this store immediately hides its products from buyers and blocks seller portal operations."
                          : "Reactivating this store restores seller portal access and storefront visibility."
                }
                confirmLabel={
                    confirmAction?.type === "review"
                        ? confirmAction.action === "approve"
                            ? "Approve Seller"
                            : "Reject Application"
                        : confirmAction?.nextStatus === "suspended"
                          ? "Suspend Store"
                          : "Reactivate Store"
                }
                variant={
                    confirmAction?.action === "reject" ||
                    confirmAction?.nextStatus === "suspended"
                        ? "danger"
                        : "primary"
                }
                isLoading={
                    reviewAppMutation.isPending ||
                    updateStatusMutation.isPending
                }
            />
        </div>
    );
}
