import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Check,
    Info,
    PauseCircle,
    PlayCircle,
    Store,
    UserCheck,
    UserX,
    X,
} from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdminSellerById,
    useReviewSellerApplication,
    useUpdateSellerStatus,
    useUpdateUserStatus,
} from "./useAdmin.js";
import { formatDate } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { Skeleton } from "../../components/feedback/Skeleton.jsx";
import { ErrorState } from "../../components/feedback/ErrorState.jsx";

export function AdminSellerDetailPage() {
    const { id } = useParams();
    const {
        data: seller,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminSellerById(id);

    useDocumentTitle(seller?.storeName || "Seller Details");

    const reviewMutation = useReviewSellerApplication();
    const statusMutation = useUpdateSellerStatus();
    const userStatusMutation = useUpdateUserStatus();

    const [confirmAction, setConfirmAction] = useState(null);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-4xl space-y-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-56 w-full rounded-2xl" />
            </div>
        );
    }

    if (isError || !seller) {
        return (
            <div className="mx-auto max-w-3xl space-y-4">
                <ErrorState
                    title="Seller not found"
                    message={getApiErrorMessage(
                        error,
                        "Unable to find this seller profile."
                    )}
                    onRetry={refetch}
                />
                <Link to="/admin/sellers">
                    <Button variant="outline">Back to Sellers</Button>
                </Link>
            </div>
        );
    }

    const handleConfirm = async () => {
        if (!confirmAction) return;
        if (confirmAction.kind === "review") {
            await reviewMutation.mutateAsync({
                id: seller._id,
                action: confirmAction.action,
            });
        } else if (confirmAction.kind === "sellerStatus") {
            await statusMutation.mutateAsync({
                id: seller._id,
                status: confirmAction.status,
            });
        } else if (confirmAction.kind === "userStatus") {
            await userStatusMutation.mutateAsync({
                id: seller.user._id,
                isActive: confirmAction.isActive,
            });
        }
        setConfirmAction(null);
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <Link
                    to="/admin/sellers"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Sellers
                </Link>
            </div>

            {/* Header & Moderation Actions */}
            <Card>
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                            <Store className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold text-slate-900">
                                    {seller.storeName}
                                </h1>
                                <StatusBadge status={seller.status} />
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-slate-500">
                                @{seller.slug} · Applied{" "}
                                {formatDate(seller.createdAt)}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {seller.status === "pending" && (
                            <>
                                <Button
                                    size="sm"
                                    onClick={() =>
                                        setConfirmAction({
                                            kind: "review",
                                            action: "approve",
                                        })
                                    }
                                >
                                    <Check
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Approve Seller
                                </Button>
                                <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() =>
                                        setConfirmAction({
                                            kind: "review",
                                            action: "reject",
                                        })
                                    }
                                >
                                    <X
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Reject
                                </Button>
                            </>
                        )}

                        {seller.status === "approved" && (
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={() =>
                                    setConfirmAction({
                                        kind: "sellerStatus",
                                        status: "suspended",
                                    })
                                }
                            >
                                <PauseCircle
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Suspend Store
                            </Button>
                        )}

                        {seller.status === "suspended" && (
                            <Button
                                size="sm"
                                onClick={() =>
                                    setConfirmAction({
                                        kind: "sellerStatus",
                                        status: "approved",
                                    })
                                }
                            >
                                <PlayCircle
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Reactivate Store
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Store Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Description
                            </p>
                            <p className="mt-0.5 text-slate-800">
                                {seller.description || "No description provided"}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Contact Email
                                </p>
                                <p className="mt-0.5 text-slate-900">
                                    {seller.contactEmail || "—"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Phone
                                </p>
                                <p className="mt-0.5 text-slate-900">
                                    {seller.phone || "—"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Subscription Plan
                                </p>
                                <p className="mt-0.5 font-semibold text-slate-900">
                                    {seller.plan?.name || "Free"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Joined Date
                                </p>
                                <p className="mt-0.5 text-slate-900">
                                    {formatDate(seller.joinedAt)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Owner Account</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Name
                            </p>
                            <p className="mt-0.5 font-semibold text-slate-900">
                                {seller.user?.name || "—"}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Email
                            </p>
                            <p className="mt-0.5 text-slate-900">
                                {seller.user?.email || "—"}
                            </p>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Account Status
                                </p>
                                <StatusBadge
                                    status={
                                        seller.user?.isActive === false
                                            ? "suspended"
                                            : "active"
                                    }
                                    className="mt-1"
                                />
                            </div>
                            {seller.user?._id && (
                                <Button
                                    size="sm"
                                    variant={
                                        seller.user.isActive === false
                                            ? "primary"
                                            : "outline"
                                    }
                                    onClick={() =>
                                        setConfirmAction({
                                            kind: "userStatus",
                                            isActive:
                                                seller.user.isActive === false,
                                        })
                                    }
                                >
                                    {seller.user.isActive === false ? (
                                        <>
                                            <UserCheck
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            Activate User
                                        </>
                                    ) : (
                                        <>
                                            <UserX
                                                className="h-3.5 w-3.5 text-red-600"
                                                aria-hidden="true"
                                            />
                                            Deactivate User
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Per-seller product count, order totals, rejection reasons on
                    seller applications, and suspension reason fields are not
                    returned or accepted by the current admin seller endpoints.
                </p>
            </div>

            <ConfirmDialog
                isOpen={Boolean(confirmAction)}
                onClose={() => setConfirmAction(null)}
                onConfirm={handleConfirm}
                title="Confirm moderation action"
                message={
                    confirmAction?.kind === "review"
                        ? `Are you sure you want to ${confirmAction.action} "${seller.storeName}"?`
                        : confirmAction?.kind === "sellerStatus"
                          ? `Change seller store status to "${confirmAction.status}"?`
                          : `${
                                confirmAction?.isActive
                                    ? "Activate"
                                    : "Deactivate"
                            } user account "${seller.user?.email || ""}"?`
                }
                confirmLabel="Confirm"
                variant={
                    confirmAction?.action === "reject" ||
                    confirmAction?.status === "suspended" ||
                    confirmAction?.isActive === false
                        ? "danger"
                        : "primary"
                }
                isLoading={
                    reviewMutation.isPending ||
                    statusMutation.isPending ||
                    userStatusMutation.isPending
                }
            />
        </div>
    );
}
