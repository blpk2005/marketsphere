import { Navigate } from "react-router-dom";
import {
    BarChart3,
    Boxes,
    CreditCard,
    LayoutDashboard,
    Package,
    ShoppingBag,
    Store,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { DashboardLayout } from "./DashboardLayout.jsx";
import { StoreLogo } from "../common/StoreLogo.jsx";
import { StatusBadge } from "../ui/Badge.jsx";
import { PageLoader } from "../feedback/Skeleton.jsx";

const SELLER_NAV = [
    {
        to: "/seller/dashboard",
        label: "Overview",
        icon: LayoutDashboard,
        end: true,
    },
    { to: "/seller/products", label: "Products", icon: Package },
    { to: "/seller/inventory", label: "Inventory", icon: Boxes },
    { to: "/seller/orders", label: "Orders", icon: ShoppingBag },
    { to: "/seller/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/seller/store", label: "Store Profile", icon: Store },
    { to: "/seller/subscription", label: "Subscription", icon: CreditCard },
];

export function SellerLayout() {
    const { sellerProfile, isLoading } = useAuth();

    if (isLoading) {
        return <PageLoader label="Loading Seller Portal..." />;
    }

    if (!sellerProfile) {
        return <Navigate to="/seller/apply" replace />;
    }

    if (sellerProfile.status !== "approved") {
        return <Navigate to="/seller/pending" replace />;
    }

    const storeCard = (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2.5">
                <StoreLogo
                    logo={sellerProfile.logo}
                    storeName={sellerProfile.storeName}
                    size="md"
                />
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {sellerProfile.storeName}
                        </p>
                        <StatusBadge status={sellerProfile.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {sellerProfile.plan?.name || "Free"} Plan
                    </p>
                </div>
            </div>
        </div>
    );

    const notificationNode = (
        <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs font-medium text-slate-500">
                {sellerProfile.storeName}
            </span>
            <StatusBadge status={sellerProfile.status} />
        </div>
    );

    return (
        <DashboardLayout
            portalLabel="Seller Portal"
            portalHome="/seller/dashboard"
            navItems={SELLER_NAV}
            sidebarHeaderExtra={storeCard}
            notificationNode={notificationNode}
        />
    );
}
