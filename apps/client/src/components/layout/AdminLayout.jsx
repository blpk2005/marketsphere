import { Link, useLocation } from "react-router-dom";
import {
    BarChart3,
    Bell,
    FolderTree,
    LayoutDashboard,
    PackageCheck,
    Settings,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import { DashboardLayout } from "./DashboardLayout.jsx";
import {
    usePendingProducts,
    useSellerApplications,
} from "../../features/admin/useAdmin.js";

const ADMIN_NAV = [
    {
        to: "/admin/dashboard",
        label: "Overview",
        icon: LayoutDashboard,
        end: true,
    },
    { to: "/admin/sellers", label: "Sellers", icon: Store },
    { to: "/admin/products", label: "Products", icon: PackageCheck },
    { to: "/admin/categories", label: "Categories", icon: FolderTree },
    { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/settings", label: "Settings", icon: Settings },
];

const ROUTE_LABELS = {
    dashboard: "Overview",
    sellers: "Sellers",
    products: "Product Moderation",
    categories: "Categories",
    orders: "Marketplace Orders",
    users: "User Management",
    analytics: "Analytics",
    settings: "Settings",
};

export function AdminLayout() {
    const location = useLocation();
    const { data: pendingApps } = useSellerApplications({ limit: 1 });
    const { data: pendingProducts } = usePendingProducts({ limit: 1 });

    const pendingSellerCount = pendingApps?.pagination?.total || 0;
    const pendingProductCount = pendingProducts?.pagination?.total || 0;
    const totalPending = pendingSellerCount + pendingProductCount;

    const segments = location.pathname
        .replace(/^\/admin\/?/, "")
        .split("/")
        .filter(Boolean);
    const currentSection =
        ROUTE_LABELS[segments[0] || "dashboard"] || "Overview";

    const breadcrumbNode = (
        <nav
            aria-label="Admin breadcrumb"
            className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex"
        >
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-700">{currentSection}</span>
        </nav>
    );

    const notificationNode = (
        <div className="flex items-center gap-2">
            {pendingSellerCount > 0 && (
                <Link
                    to="/admin/sellers"
                    className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 md:inline-flex"
                >
                    {pendingSellerCount} seller app
                    {pendingSellerCount === 1 ? "" : "s"}
                </Link>
            )}
            {pendingProductCount > 0 && (
                <Link
                    to="/admin/products"
                    className="hidden items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100 md:inline-flex"
                >
                    {pendingProductCount} pending product
                    {pendingProductCount === 1 ? "" : "s"}
                </Link>
            )}
            <Link
                to={pendingProductCount > 0 ? "/admin/products" : "/admin/sellers"}
                title={`${totalPending} pending moderation items`}
                aria-label={`${totalPending} pending moderation items`}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {totalPending > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                        {totalPending}
                    </span>
                )}
            </Link>
        </div>
    );

    return (
        <DashboardLayout
            portalLabel="Admin Console"
            portalHome="/admin/dashboard"
            navItems={ADMIN_NAV}
            headerLeftExtra={breadcrumbNode}
            notificationNode={notificationNode}
        />
    );
}
