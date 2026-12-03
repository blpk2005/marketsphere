import { useEffect, useState } from "react";
import {
    Link,
    NavLink,
    Outlet,
    useNavigate,
    useSearchParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
    ChevronDown,
    Heart,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Search,
    ShieldCheck,
    ShoppingCart,
    Store,
    User,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { useAnalytics } from "../../hooks/useAnalytics.js";
import { categoryService } from "../../services/category.service.js";
import { cartService } from "../../services/cart.service.js";
import { wishlistService } from "../../services/wishlist.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { Logo } from "../common/Logo.jsx";
import { Dropdown } from "../ui/Dropdown.jsx";
import { Button } from "../ui/Button.jsx";
import { StatusBadge } from "../ui/Badge.jsx";

export function StorefrontLayout() {
    const { user, role, sellerProfile, isAuthenticated, logout } = useAuth();
    const { track } = useAnalytics();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const urlSearch = searchParams.get("search") || "";
    const [searchValue, setSearchValue] = useState(urlSearch);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        setSearchValue(urlSearch);
    }, [urlSearch]);

    const { data: categories = [] } = useQuery({
        queryKey: queryKeys.categories.all(false),
        queryFn: () => categoryService.listCategories(),
        staleTime: 5 * 60 * 1000,
    });

    const isBuyer = role === "buyer";

    const { data: cart } = useQuery({
        queryKey: queryKeys.cart.current,
        queryFn: cartService.getCart,
        enabled: isBuyer,
    });

    const { data: wishlist } = useQuery({
        queryKey: queryKeys.wishlist.current,
        queryFn: wishlistService.getWishlist,
        enabled: isBuyer,
    });

    const cartItemCount =
        cart?.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
    const wishlistCount = wishlist?.products?.length || 0;

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const trimmed = searchValue.trim();
        if (trimmed) {
            track({ eventType: "search", searchQuery: trimmed });
            navigate(`/products?search=${encodeURIComponent(trimmed)}`);
        } else {
            navigate("/products");
        }
        setMobileMenuOpen(false);
    };

    const handleLogout = async () => {
        navigate("/", { replace: true });
        await logout();
        toast.success("Signed out successfully");
    };

    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
            <a
                href="#main-content"
                className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg"
            >
                Skip to main content
            </a>

            {/* Top Utility Strip */}
            <div className="border-b border-slate-800 bg-slate-900 text-sm text-slate-300">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
                    <p className="truncate">
                        Multi-vendor marketplace · Verified sellers &amp;
                        transparent inventory
                    </p>
                    <div className="hidden items-center gap-5 sm:flex">
                        {role === "admin" && (
                            <Link
                                to="/admin"
                                className="inline-flex items-center gap-1.5 font-medium text-amber-300 hover:text-amber-200"
                            >
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                Admin Console
                            </Link>
                        )}
                        {role === "seller" && (
                            <Link
                                to="/seller"
                                className="inline-flex items-center gap-1.5 font-medium text-blue-300 hover:text-blue-200"
                            >
                                <Store className="h-4 w-4" aria-hidden="true" />
                                Seller Portal
                            </Link>
                        )}
                        {(!isAuthenticated || role === "buyer") && (
                            <Link
                                to="/become-seller"
                                className="inline-flex items-center gap-1.5 font-medium text-slate-200 hover:text-white"
                            >
                                <Store className="h-4 w-4" aria-hidden="true" />
                                {sellerProfile ? (
                                    <span className="inline-flex items-center gap-1.5">
                                        Seller Application
                                        <StatusBadge
                                            status={sellerProfile.status}
                                        />
                                    </span>
                                ) : (
                                    "Sell on MarketSphere"
                                )}
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Main Header */}
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-6 sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-label="Toggle navigation menu"
                        className="shrink-0 rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 sm:p-2 lg:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        )}
                    </button>

                    <Logo to="/" className="shrink-0" />

                    <nav
                        aria-label="Primary links"
                        className="hidden items-center gap-1.5 lg:flex"
                    >
                        <NavLink
                            to="/"
                            end
                            className={({ isActive }) =>
                                `rounded-lg px-3.5 py-2 text-base font-semibold transition-colors ${
                                    isActive
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-slate-700 hover:bg-slate-100"
                                }`
                            }
                        >
                            Home
                        </NavLink>
                        <NavLink
                            to="/products"
                            className={({ isActive }) =>
                                `rounded-lg px-3.5 py-2 text-base font-semibold transition-colors ${
                                    isActive
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-slate-700 hover:bg-slate-100"
                                }`
                            }
                        >
                            Shop
                        </NavLink>
                    </nav>

                    {/* Desktop Search */}
                    <search className="hidden flex-1 md:block">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="relative flex w-full max-w-2xl items-center"
                        >
                            <label htmlFor="desktop-search" className="visually-hidden">
                                Search products
                            </label>
                            <input
                                id="desktop-search"
                                type="search"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                placeholder="Search electronics, fashion, home essentials..."
                                className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-4 pr-24 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white"
                            />
                            <Button
                                type="submit"
                                size="sm"
                                className="absolute right-1.5 rounded-lg"
                            >
                                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                                Search
                            </Button>
                        </form>
                    </search>

                    {/* Right Actions */}
                    <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2.5">
                        {(!isAuthenticated || isBuyer) && (
                            <>
                                <Link
                                    to="/wishlist"
                                    aria-label={`Wishlist (${wishlistCount} items)`}
                                    className="relative inline-flex h-9 items-center gap-2 rounded-xl px-2 text-base font-medium text-slate-700 hover:bg-slate-100 sm:h-10 sm:px-3"
                                >
                                    <Heart className="h-5 w-5" aria-hidden="true" />
                                    <span className="hidden xl:inline">Wishlist</span>
                                    {wishlistCount > 0 && (
                                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-xs font-semibold text-white">
                                            {wishlistCount}
                                        </span>
                                    )}
                                </Link>

                                <Link
                                    to="/cart"
                                    aria-label={`Cart (${cartItemCount} items)`}
                                    className="relative inline-flex h-9 items-center gap-2 rounded-xl px-2 text-base font-medium text-slate-700 hover:bg-slate-100 sm:h-10 sm:px-3"
                                >
                                    <ShoppingCart
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                    <span className="hidden xl:inline">Cart</span>
                                    {cartItemCount > 0 && (
                                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">
                                            {cartItemCount}
                                        </span>
                                    )}
                                </Link>
                            </>
                        )}

                        {isAuthenticated ? (
                            <Dropdown
                                trigger={({ open, toggle }) => (
                                    <button
                                        type="button"
                                        onClick={toggle}
                                        aria-expanded={open}
                                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-base font-medium text-slate-800 hover:bg-slate-50"
                                    >
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                                            {user?.name?.charAt(0)?.toUpperCase() || (
                                                <User className="h-4 w-4" />
                                            )}
                                        </span>
                                        <span className="hidden max-w-32 truncate sm:inline">
                                            {user?.name}
                                        </span>
                                        <ChevronDown
                                            className="h-4 w-4 text-slate-400"
                                            aria-hidden="true"
                                        />
                                    </button>
                                )}
                            >
                                <div className="border-b border-slate-100 px-3 py-2">
                                    <p className="truncate text-sm font-semibold text-slate-900">
                                        {user?.name}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">
                                        {user?.email}
                                    </p>
                                </div>
                                <div className="py-1">
                                    <Link
                                        to="/account"
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                    >
                                        <User
                                            className="h-4 w-4 text-slate-500"
                                            aria-hidden="true"
                                        />
                                        My Account
                                    </Link>
                                    {isBuyer && (
                                        <>
                                            <Link
                                                to="/orders"
                                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            >
                                                <Package
                                                    className="h-4 w-4 text-slate-500"
                                                    aria-hidden="true"
                                                />
                                                My Orders
                                            </Link>
                                            <Link
                                                to="/wishlist"
                                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            >
                                                <Heart
                                                    className="h-4 w-4 text-slate-500"
                                                    aria-hidden="true"
                                                />
                                                Wishlist
                                            </Link>
                                            <Link
                                                to="/become-seller"
                                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                            >
                                                <Store
                                                    className="h-4 w-4 text-slate-500"
                                                    aria-hidden="true"
                                                />
                                                {sellerProfile
                                                    ? "Seller Application"
                                                    : "Become a Seller"}
                                            </Link>
                                        </>
                                    )}
                                    {role === "seller" && (
                                        <Link
                                            to="/seller"
                                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                        >
                                            <LayoutDashboard
                                                className="h-4 w-4 text-slate-500"
                                                aria-hidden="true"
                                            />
                                            Seller Portal
                                        </Link>
                                    )}
                                    {role === "admin" && (
                                        <Link
                                            to="/admin"
                                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                        >
                                            <ShieldCheck
                                                className="h-4 w-4 text-slate-500"
                                                aria-hidden="true"
                                            />
                                            Admin Dashboard
                                        </Link>
                                    )}
                                </div>
                                <div className="border-t border-slate-100 pt-1">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                        <LogOut
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Sign out
                                    </button>
                                </div>
                            </Dropdown>
                        ) : (
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <Link to="/login">
                                    <Button variant="ghost" size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
                                        Sign in
                                    </Button>
                                </Link>
                                <Link to="/register" className="hidden sm:inline-flex">
                                    <Button size="md">Create account</Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Search */}
                <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
                    <search>
                        <form
                            onSubmit={handleSearchSubmit}
                            className="relative flex items-center"
                        >
                            <label htmlFor="mobile-search" className="visually-hidden">
                                Search products
                            </label>
                            <input
                                id="mobile-search"
                                type="search"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                placeholder="Search products..."
                                className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-3.5 pr-12 text-sm focus:border-blue-600 focus:bg-white"
                            />
                            <button
                                type="submit"
                                aria-label="Search"
                                className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white"
                            >
                                <Search className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </form>
                    </search>
                </div>

                {/* Category Nav Strip */}
                <nav
                    aria-label="Product categories"
                    className="hidden border-t border-slate-100 bg-slate-50/70 lg:block"
                >
                    <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
                        <NavLink
                            to="/products"
                            end
                            className={({ isActive }) =>
                                `shrink-0 rounded-lg px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
                                    isActive && !searchParams.get("category")
                                        ? "bg-slate-900 text-white"
                                        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                                }`
                            }
                        >
                            All Products
                        </NavLink>
                        {categories.map((cat) => {
                            const active =
                                searchParams.get("category") === cat._id;
                            return (
                                <Link
                                    key={cat._id}
                                    to={`/products?category=${cat._id}`}
                                    className={`shrink-0 rounded-lg px-3.5 py-1.5 text-[15px] font-medium transition-colors ${
                                        active
                                            ? "bg-slate-900 text-white"
                                            : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                                    }`}
                                >
                                    {cat.name}
                                </Link>
                            );
                        })}
                    </div>
                </nav>

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <nav
                        aria-label="Mobile navigation"
                        className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
                    >
                        <div className="space-y-1">
                            <Link
                                to="/"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-100"
                            >
                                Home
                            </Link>
                            <Link
                                to="/products"
                                onClick={() => setMobileMenuOpen(false)}
                                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-800 hover:bg-slate-100"
                            >
                                Shop All Products
                            </Link>
                            {categories.map((cat) => (
                                <Link
                                    key={cat._id}
                                    to={`/products?category=${cat._id}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="block rounded-lg px-3 py-2 text-base text-slate-600 hover:bg-slate-100"
                                >
                                    {cat.name}
                                </Link>
                            ))}
                            <div className="my-2 border-t border-slate-100 pt-2">
                                {role === "seller" && (
                                    <Link
                                        to="/seller"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block rounded-lg px-3 py-2 text-base font-medium text-blue-600 hover:bg-blue-50"
                                    >
                                        Seller Portal
                                    </Link>
                                )}
                                {role === "admin" && (
                                    <Link
                                        to="/admin"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block rounded-lg px-3 py-2 text-base font-medium text-amber-700 hover:bg-amber-50"
                                    >
                                        Admin Dashboard
                                    </Link>
                                )}
                                {(!isAuthenticated || isBuyer) && (
                                    <Link
                                        to="/become-seller"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-100"
                                    >
                                        Sell on MarketSphere
                                    </Link>
                                )}
                                {!isAuthenticated && (
                                    <div className="mt-2 grid grid-cols-2 gap-2 pt-2">
                                        <Link
                                            to="/login"
                                            onClick={() =>
                                                setMobileMenuOpen(false)
                                            }
                                        >
                                            <Button
                                                variant="outline"
                                                className="w-full"
                                            >
                                                Sign in
                                            </Button>
                                        </Link>
                                        <Link
                                            to="/register"
                                            onClick={() =>
                                                setMobileMenuOpen(false)
                                            }
                                        >
                                            <Button className="w-full">
                                                Create account
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            <main id="main-content" className="flex-1">
                <Outlet />
            </main>

            <footer className="mt-16 border-t border-slate-200 bg-white">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <Logo to="/" />
                        <p className="mt-3 text-sm leading-relaxed text-slate-500">
                            A curated multi-vendor marketplace connecting buyers
                            with verified independent stores across India.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                            Marketplace
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            <li>
                                <Link to="/products" className="hover:text-slate-900">
                                    Browse All Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/cart" className="hover:text-slate-900">
                                    Shopping Cart
                                </Link>
                            </li>
                            <li>
                                <Link to="/wishlist" className="hover:text-slate-900">
                                    Saved Wishlist
                                </Link>
                            </li>
                            <li>
                                <Link to="/orders" className="hover:text-slate-900">
                                    Track Orders
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                            Sell With Us
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            <li>
                                <Link
                                    to="/become-seller"
                                    className="hover:text-slate-900"
                                >
                                    Apply as a Seller
                                </Link>
                            </li>
                            {role === "seller" && (
                                <li>
                                    <Link
                                        to="/seller"
                                        className="hover:text-slate-900"
                                    >
                                        Seller Dashboard
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                            Account
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            {!isAuthenticated ? (
                                <>
                                    <li>
                                        <Link
                                            to="/login"
                                            className="hover:text-slate-900"
                                        >
                                            Sign In
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            to="/register"
                                            className="hover:text-slate-900"
                                        >
                                            Create Account
                                        </Link>
                                    </li>
                                </>
                            ) : (
                                <li>
                                    <span className="text-slate-500">
                                        Signed in as {user?.email}
                                    </span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-100 bg-slate-50 py-4">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
                        <p>&copy; {new Date().getFullYear()} MarketSphere. All rights reserved.</p>
                        <p>Secure HttpOnly session authentication</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
