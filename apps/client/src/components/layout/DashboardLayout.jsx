import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Bell,
    ChevronDown,
    LogOut,
    Menu,
    User,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../hooks/useAuth.js";
import { Logo } from "../common/Logo.jsx";
import { StatusBadge } from "../ui/Badge.jsx";
import { Button } from "../ui/Button.jsx";
import { Dropdown } from "../ui/Dropdown.jsx";

export function DashboardLayout({
    portalLabel,
    portalHome,
    navItems,
    sidebarHeaderExtra = null,
    headerLeftExtra = null,
    notificationNode = null,
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        navigate("/", { replace: true });
        await logout();
        toast.success("Signed out successfully");
    };

    const renderNavLinks = (onNavigate) => (
        <nav aria-label={`${portalLabel} navigation`} className="space-y-1">
            {navItems.map((item) => {
                const Icon = item.icon;
                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                                isActive
                                    ? "bg-blue-50 text-blue-700"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }`
                        }
                    >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );

    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
            <a
                href="#dashboard-main"
                className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            >
                Skip to main content
            </a>

            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
                <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
                    <Logo to="/" />
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-4">
                    <div className="mb-3 px-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {portalLabel}
                        </p>
                    </div>
                    {sidebarHeaderExtra && (
                        <div className="mb-4 px-1">{sidebarHeaderExtra}</div>
                    )}
                    {renderNavLinks(undefined)}
                </div>

                <div className="border-t border-slate-100 p-3 space-y-2">
                    <Link
                        to="/"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Back to Marketplace
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
                        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
                            <Logo to="/" />
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(false)}
                                aria-label="Close sidebar"
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto px-3 py-4">
                            {sidebarHeaderExtra && (
                                <div className="mb-4 px-1">
                                    {sidebarHeaderExtra}
                                </div>
                            )}
                            {renderNavLinks(() => setSidebarOpen(false))}
                        </div>
                        <div className="border-t border-slate-100 p-3 space-y-2">
                            <Link
                                to="/"
                                onClick={() => setSidebarOpen(false)}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                            >
                                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                Back to Marketplace
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4" aria-hidden="true" />
                                Sign out
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                            className="lg:hidden"
                        >
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        </Button>
                        <Link
                            to={portalHome}
                            className="text-base font-semibold text-slate-900 hover:text-blue-600"
                        >
                            {portalLabel}
                        </Link>
                        {headerLeftExtra}
                    </div>

                    <div className="flex items-center gap-3">
                        {notificationNode || (
                            <span
                                title="Status notifications"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500"
                            >
                                <Bell className="h-4 w-4" aria-hidden="true" />
                            </span>
                        )}
                        <Dropdown
                            trigger={({ open, toggle }) => (
                                <button
                                    type="button"
                                    onClick={toggle}
                                    aria-expanded={open}
                                    aria-label="Account menu"
                                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left transition-colors hover:bg-slate-100"
                                >
                                    <div className="text-right">
                                        <p className="text-xs font-semibold text-slate-900">
                                            {user?.name}
                                        </p>
                                        <p className="hidden text-[11px] text-slate-500 sm:block">
                                            {user?.email}
                                        </p>
                                    </div>
                                    <StatusBadge status={user?.role} />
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
                                <Link
                                    to="/"
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                >
                                    <ArrowLeft
                                        className="h-4 w-4 text-slate-500"
                                        aria-hidden="true"
                                    />
                                    Marketplace Storefront
                                </Link>
                            </div>
                            <div className="border-t border-slate-100 pt-1">
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    <LogOut
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Sign out
                                </button>
                            </div>
                        </Dropdown>
                    </div>
                </header>

                <main
                    id="dashboard-main"
                    className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
