import { Navigate, createBrowserRouter } from "react-router-dom";
import { StorefrontLayout } from "../components/layout/StorefrontLayout.jsx";
import { SellerLayout } from "../components/layout/SellerLayout.jsx";
import { AdminLayout } from "../components/layout/AdminLayout.jsx";
import {
    GuestOnlyRoute,
    ProtectedRoute,
    RoleRoute,
} from "../components/common/RouteGuards.jsx";
import {
    NotFoundPage,
    UnauthorizedPage,
} from "../components/common/StatusPages.jsx";
import { HomePage } from "../features/buyer/HomePage.jsx";
import { ProductListPage } from "../features/products/ProductListPage.jsx";
import { ProductDetailPage } from "../features/products/ProductDetailPage.jsx";
import { RootLayout } from "./RootLayout.jsx";
import { RouteSuspense } from "./RouteSuspense.jsx";
import * as pages from "./lazyPages.js";

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
            {
                element: <GuestOnlyRoute />,
        children: [
            {
                path: "/login",
                element: (
                    <RouteSuspense>
                        <pages.LoginPage />
                    </RouteSuspense>
                ),
            },
            {
                path: "/register",
                element: (
                    <RouteSuspense>
                        <pages.RegisterPage />
                    </RouteSuspense>
                ),
            },
            {
                path: "/forgot-password",
                element: (
                    <RouteSuspense>
                        <pages.ForgotPasswordPage />
                    </RouteSuspense>
                ),
            },
            {
                path: "/reset-password",
                element: (
                    <RouteSuspense>
                        <pages.ResetPasswordPage />
                    </RouteSuspense>
                ),
            },
        ],
    },
        {
            element: <StorefrontLayout />,
            children: [
                { path: "/", element: <HomePage /> },
                { path: "/index.html", element: <Navigate to="/" replace /> },
                { path: "/home", element: <Navigate to="/" replace /> },
                { path: "/shop", element: <Navigate to="/products" replace /> },
                {
                    path: "/categories",
                    element: <Navigate to="/products" replace />,
                },
                { path: "/products", element: <ProductListPage /> },
            {
                path: "/products/slug/:slug",
                element: <ProductDetailPage bySlug />,
            },
            { path: "/products/:id", element: <ProductDetailPage /> },
            {
                element: <RoleRoute allowedRoles={["buyer"]} />,
                children: [
                    {
                        path: "/cart",
                        element: (
                            <RouteSuspense>
                                <pages.CartPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/wishlist",
                        element: (
                            <RouteSuspense>
                                <pages.WishlistPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/checkout",
                        element: (
                            <RouteSuspense>
                                <pages.CheckoutPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/orders",
                        element: (
                            <RouteSuspense>
                                <pages.OrdersPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/orders/:id",
                        element: (
                            <RouteSuspense>
                                <pages.OrderDetailPage />
                            </RouteSuspense>
                        ),
                    },
                ],
            },
            {
                element: <ProtectedRoute />,
                children: [
                    {
                        path: "/account",
                        element: (
                            <RouteSuspense>
                                <pages.AccountPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/become-seller",
                        element: (
                            <RouteSuspense>
                                <pages.SellerApplicationPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/seller/apply",
                        element: (
                            <RouteSuspense>
                                <pages.SellerApplicationPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "/seller/pending",
                        element: (
                            <RouteSuspense>
                                <pages.SellerPendingPage />
                            </RouteSuspense>
                        ),
                    },
                ],
            },
            { path: "/unauthorized", element: <UnauthorizedPage /> },
        ],
    },
    {
        path: "/seller",
        element: <RoleRoute allowedRoles={["seller"]} />,
        children: [
            {
                element: <SellerLayout />,
                children: [
                    {
                        index: true,
                        element: <Navigate to="/seller/dashboard" replace />,
                    },
                    {
                        path: "dashboard",
                        element: (
                            <RouteSuspense>
                                <pages.SellerDashboardPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "products",
                        element: (
                            <RouteSuspense>
                                <pages.SellerProductsPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "products/new",
                        element: (
                            <RouteSuspense>
                                <pages.SellerProductCreatePage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "products/:id/edit",
                        element: (
                            <RouteSuspense>
                                <pages.SellerProductEditPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "inventory",
                        element: (
                            <RouteSuspense>
                                <pages.SellerInventoryPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "orders",
                        element: (
                            <RouteSuspense>
                                <pages.SellerOrdersPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "orders/:id",
                        element: (
                            <RouteSuspense>
                                <pages.SellerOrderDetailPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "analytics",
                        element: (
                            <RouteSuspense>
                                <pages.SellerAnalyticsPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "store",
                        element: (
                            <RouteSuspense>
                                <pages.SellerStorePage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "profile",
                        element: (
                            <RouteSuspense>
                                <pages.SellerStorePage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "subscription",
                        element: (
                            <RouteSuspense>
                                <pages.SellerSubscriptionPage />
                            </RouteSuspense>
                        ),
                    },
                ],
            },
        ],
    },
    {
        path: "/admin",
        element: <RoleRoute allowedRoles={["admin"]} />,
        children: [
            {
                element: <AdminLayout />,
                children: [
                    {
                        index: true,
                        element: <Navigate to="/admin/dashboard" replace />,
                    },
                    {
                        path: "dashboard",
                        element: (
                            <RouteSuspense>
                                <pages.AdminDashboardPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "sellers",
                        element: (
                            <RouteSuspense>
                                <pages.AdminSellersPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "sellers/:id",
                        element: (
                            <RouteSuspense>
                                <pages.AdminSellerDetailPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "products",
                        element: (
                            <RouteSuspense>
                                <pages.AdminProductsPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "products/:id",
                        element: (
                            <RouteSuspense>
                                <pages.AdminProductDetailPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "categories",
                        element: (
                            <RouteSuspense>
                                <pages.AdminCategoriesPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "orders",
                        element: (
                            <RouteSuspense>
                                <pages.AdminOrdersPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "users",
                        element: (
                            <RouteSuspense>
                                <pages.AdminUsersPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "analytics",
                        element: (
                            <RouteSuspense>
                                <pages.AdminAnalyticsPage />
                            </RouteSuspense>
                        ),
                    },
                    {
                        path: "settings",
                        element: (
                            <RouteSuspense>
                                <pages.AdminSettingsPage />
                            </RouteSuspense>
                        ),
                    },
                ],
            },
        ],
    },
    {
        element: <StorefrontLayout />,
        children: [{ path: "*", element: <NotFoundPage /> }],
    },
        ],
    },
]);
