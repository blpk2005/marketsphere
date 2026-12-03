import { useState } from "react";
import { Shield, UserCheck, UserX, Users } from "lucide-react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import {
    useAdminAnalytics,
    useAdminUsers,
    useUpdateUserStatus,
} from "./useAdmin.js";
import { formatDate, formatNumber } from "../../lib/utils.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { Select } from "../../components/ui/Select.jsx";
import { StatusBadge } from "../../components/ui/Badge.jsx";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog.jsx";
import { StoreLogo } from "../../components/common/StoreLogo.jsx";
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
    const [roleFilter, setRoleFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const [toggleTarget, setToggleTarget] = useState(null);

    const { data: analytics } = useAdminAnalytics();
    const { data, isLoading, isError, error, refetch } = useAdminUsers({
        page,
        limit: 20,
        search: search.trim(),
        role: roleFilter,
        status: statusFilter,
    });
    const updateUserStatus = useUpdateUserStatus();

    const users = data?.users || [];
    const pagination = data?.pagination || {
        page: 1,
        totalPages: 1,
        total: users.length,
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    User Management
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    View and manage all marketplace accounts across customers,
                    sellers, and administrators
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

            <div className="grid gap-3 sm:grid-cols-3">
                <Input
                    label="Search by name or email"
                    type="search"
                    placeholder="Search customers, sellers, admins..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                />
                <Select
                    label="Filter by role"
                    value={roleFilter}
                    onChange={(e) => {
                        setRoleFilter(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Roles</option>
                    <option value="buyer">Customers (Buyers)</option>
                    <option value="seller">Sellers</option>
                    <option value="admin">Administrators</option>
                </Select>
                <Select
                    label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Deactivated</option>
                </Select>
            </div>

            {isLoading ? (
                <TableSkeleton rows={6} columns={6} />
            ) : isError ? (
                <ErrorState
                    title="Unable to load user accounts"
                    message={getApiErrorMessage(error)}
                    onRetry={refetch}
                />
            ) : users.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No matching user accounts"
                    description="No registered users matched your current filters."
                />
            ) : (
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Storefront</TableHead>
                                <TableHead>Registered</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Account Action
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((u) => (
                                <TableRow key={u._id}>
                                    <TableCell>
                                        <p className="font-semibold text-slate-900">
                                            {u.name}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {u.email}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={u.role} />
                                    </TableCell>
                                    <TableCell>
                                        {u.sellerProfile ? (
                                            <div className="flex items-center gap-2">
                                                <StoreLogo
                                                    logo={u.sellerProfile.logo}
                                                    storeName={
                                                        u.sellerProfile.storeName
                                                    }
                                                    size="sm"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-slate-800">
                                                        {
                                                            u.sellerProfile
                                                                .storeName
                                                        }
                                                    </p>
                                                    <p className="text-xs capitalize text-slate-500">
                                                        {u.sellerProfile.status}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                {u.role === "admin"
                                                    ? "Platform Admin"
                                                    : "Customer Account"}
                                            </span>
                                        )}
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
                                        {u.role === "admin" ? (
                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                                                <Shield
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                                Protected
                                            </span>
                                        ) : (
                                            <Button
                                                size="sm"
                                                variant={
                                                    u.isActive === false
                                                        ? "primary"
                                                        : "outline"
                                                }
                                                onClick={() =>
                                                    setToggleTarget(u)
                                                }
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
                                        )}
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
                        : toggleTarget?.role === "seller"
                          ? "Deactivating a seller user also suspends their approved store and blocks login."
                          : "Deactivating this user blocks them from signing in."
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
