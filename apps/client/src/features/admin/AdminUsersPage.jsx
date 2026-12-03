import { useState } from "react";
import { Info, UserCheck, UserX, Users } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdminAnalytics,
    useAdminSellers,
    useUpdateUserStatus,
} from "./useAdmin.js";
import { formatDate, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";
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

export function AdminUsersPage() {
    useDocumentTitle("User Management");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [toggleTarget, setToggleTarget] = useState(null);

    const { data: analytics } = useAdminAnalytics();
    const { data, isLoading, isError, error, refetch } = useAdminSellers({
        page,
        limit: 20,
    });
    const updateUserStatus = useUpdateUserStatus();

    const sellers = data?.sellers || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1 };

    const sellerUsers = sellers
        .filter((s) => s.user)
        .map((s) => ({
            ...s.user,
            storeName: s.storeName,
            sellerStatus: s.status,
            sellerRole: s.status === "approved" ? "seller" : "buyer",
        }));

    const filteredUsers = search.trim()
        ? sellerUsers.filter(
              (u) =>
                  u.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
                  u.email?.toLowerCase().includes(search.trim().toLowerCase())
          )
        : sellerUsers;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    User Management
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Manage account activation for users associated with store
                    records
                </p>
            </div>

            {analytics && (
                <Card>
                    <CardContent className="flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Total Registered Users (All Roles)
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {formatNumber(analytics.totalUsers || 0)}
                            </p>
                        </div>
                        <Users
                            className="h-6 w-6 text-blue-600"
                            aria-hidden="true"
                        />
                    </CardContent>
                </Card>
            )}

            <div className="max-w-sm">
                <Input
                    label="Filter seller accounts by name or email"
                    type="search"
                    placeholder="Search loaded users..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={5} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load user accounts"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : filteredUsers.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No matching seller accounts"
                    description="Only users linked to seller applications are returned by GET /api/admin/sellers."
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Associated Store</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Registered</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Account Action
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.map((u) => (
                                <TableRow key={u._id}>
                                    <TableCell>
                                        <p className="font-semibold text-slate-900">
                                            {u.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {u.email}
                                        </p>
                                    </TableCell>
                                    <TableCell className="text-slate-700">
                                        {u.storeName}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={u.sellerRole} />
                                    </TableCell>
                                    <TableCell className="text-slate-500">
                                        {formatDate(u.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            status={
                                                u.isActive === false
                                                    ? "suspended"
                                                    : "active"
                                            }
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant={
                                                u.isActive === false
                                                    ? "primary"
                                                    : "outline"
                                            }
                                            onClick={() => setToggleTarget(u)}
                                        >
                                            {u.isActive === false ? (
                                                <>
                                                    <UserCheck
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    Activate
                                                </>
                                            ) : (
                                                <>
                                                    <UserX
                                                        className="h-3.5 w-3.5 text-red-600"
                                                        aria-hidden="true"
                                                    />
                                                    Deactivate
                                                </>
                                            )}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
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

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
                <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                />
                <p>
                    Backend gap: <code>PATCH /api/admin/users/:id/status</code>{" "}
                    is available for activating/deactivating non-admin users,
                    but there is no <code>GET /api/admin/users</code> endpoint
                    to list standalone buyer accounts.
                </p>
            </div>

            <ConfirmDialog
                isOpen={Boolean(toggleTarget)}
                onClose={() => setToggleTarget(null)}
                onConfirm={async () => {
                    if (!toggleTarget) return;
                    await updateUserStatus.mutateAsync({
                        id: toggleTarget._id,
                        isActive: toggleTarget.isActive === false,
                    });
                    setToggleTarget(null);
                }}
                title={
                    toggleTarget?.isActive === false
                        ? `Activate ${toggleTarget.name}?`
                        : `Deactivate ${toggleTarget?.name}?`
                }
                message={
                    toggleTarget?.isActive === false
                        ? "This restores login access for this user account."
                        : "Deactivating a seller user also suspends their approved store and blocks login."
                }
                confirmLabel={
                    toggleTarget?.isActive === false
                        ? "Activate User"
                        : "Deactivate User"
                }
                variant={
                    toggleTarget?.isActive === false ? "primary" : "danger"
                }
                isLoading={updateUserStatus.isPending}
            />
        </div>
    );
}
