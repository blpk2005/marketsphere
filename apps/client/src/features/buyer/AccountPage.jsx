import { Link, useNavigate } from "react-router-dom";
import {
    Heart,
    LogOut,
    Mail,
    Package,
    Phone,
    ShieldCheck,
    ShoppingCart,
    Store,
    User,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { SellerStatusBanner } from "../../components/common/SellerStatusBanner.jsx";
import { Badge, StatusBadge } from "../../components/ui/Badge.jsx";
import { Button } from "../../components/ui/Button.jsx";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../../components/ui/Card.jsx";

export function AccountPage() {
    useDocumentTitle("My Account");
    const { user, role, sellerProfile, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        toast.success("Signed out successfully");
        navigate("/");
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        My Account
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Account details and quick marketplace links
                    </p>
                </div>

                <Button variant="outline" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                </Button>
            </div>

            {sellerProfile && (
                <SellerStatusBanner
                    sellerProfile={sellerProfile}
                    showPortalAction
                />
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User
                            className="h-4 w-4 text-slate-500"
                            aria-hidden="true"
                        />
                        Profile Information
                    </CardTitle>
                    <CardDescription>
                        Loaded from your authenticated session (`/api/auth/me`).
                        Profile editing is not exposed by the backend.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">
                            Full Name
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            {user?.name || "—"}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            Email Address
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-slate-900">
                                {user?.email || "—"}
                            </p>
                            <Badge
                                variant={
                                    user?.isEmailVerified
                                        ? "success"
                                        : "neutral"
                                }
                            >
                                {user?.isEmailVerified
                                    ? "Verified"
                                    : "Unverified"}
                            </Badge>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            Phone
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-700">
                            {user?.phone || "Not provided"}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <ShieldCheck
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            Account Role
                        </p>
                        <div className="mt-1">
                            <StatusBadge status={role} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Links */}
            <div className="grid gap-4 sm:grid-cols-3">
                {role === "buyer" && (
                    <>
                        <Link
                            to="/orders"
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Package
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="font-semibold text-slate-900">
                                    My Orders
                                </p>
                                <p className="text-xs text-slate-500">
                                    View order history &amp; status
                                </p>
                            </div>
                        </Link>

                        <Link
                            to="/wishlist"
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <Heart
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="font-semibold text-slate-900">
                                    Wishlist
                                </p>
                                <p className="text-xs text-slate-500">
                                    Saved products
                                </p>
                            </div>
                        </Link>

                        <Link
                            to="/cart"
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <ShoppingCart
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="font-semibold text-slate-900">
                                    Shopping Cart
                                </p>
                                <p className="text-xs text-slate-500">
                                    Review items &amp; checkout
                                </p>
                            </div>
                        </Link>
                    </>
                )}

                {role === "buyer" && (
                    <Link
                        to="/become-seller"
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300 sm:col-span-3"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Store className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="font-semibold text-slate-900">
                                {sellerProfile
                                    ? "View Seller Application Status"
                                    : "Become a Seller on MarketSphere"}
                            </p>
                            <p className="text-xs text-slate-500">
                                Apply to open your own storefront and publish
                                products
                            </p>
                        </div>
                    </Link>
                )}

                {role === "seller" && (
                    <Link
                        to="/seller"
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300 sm:col-span-3"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Store className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="font-semibold text-slate-900">
                                Open Seller Portal
                            </p>
                            <p className="text-xs text-slate-500">
                                Manage products, inventory, orders, and
                                analytics
                            </p>
                        </div>
                    </Link>
                )}

                {role === "admin" && (
                    <Link
                        to="/admin"
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-blue-300 sm:col-span-3"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                            <ShieldCheck
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <div>
                            <p className="font-semibold text-slate-900">
                                Open Admin Console
                            </p>
                            <p className="text-xs text-slate-500">
                                Moderate sellers, products, categories, and
                                analytics
                            </p>
                        </div>
                    </Link>
                )}
            </div>
        </div>
    );
}
