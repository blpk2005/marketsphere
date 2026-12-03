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
import { LoginPage } from "../features/auth/LoginPage.jsx";
import { RegisterPage } from "../features/auth/RegisterPage.jsx";
import { HomePage } from "../features/buyer/HomePage.jsx";
import { AccountPage } from "../features/buyer/AccountPage.jsx";
import { ProductListPage } from "../features/products/ProductListPage.jsx";
import { ProductDetailPage } from "../features/products/ProductDetailPage.jsx";
import { CartPage } from "../features/cart/CartPage.jsx";
import { WishlistPage } from "../features/wishlist/WishlistPage.jsx";
import { CheckoutPage } from "../features/orders/CheckoutPage.jsx";
import { OrdersPage } from "../features/orders/OrdersPage.jsx";
import { OrderDetailPage } from "../features/orders/OrderDetailPage.jsx";
import { SellerApplicationPage } from "../features/seller/SellerApplicationPage.jsx";
import { SellerPendingPage } from "../features/seller/SellerPendingPage.jsx";
import { SellerDashboardPage } from "../features/seller/SellerDashboardPage.jsx";
import { SellerProductsPage } from "../features/seller/SellerProductsPage.jsx";
import {
    SellerProductCreatePage,
    SellerProductEditPage,
} from "../features/seller/SellerProductPages.jsx";
import { SellerInventoryPage } from "../features/seller/SellerInventoryPage.jsx";
import { SellerOrdersPage } from "../features/seller/SellerOrdersPage.jsx";
import { SellerOrderDetailPage } from "../features/seller/SellerOrderDetailPage.jsx";
import { SellerAnalyticsPage } from "../features/seller/SellerAnalyticsPage.jsx";
import {
    SellerStorePage,
    SellerSubscriptionPage,
} from "../features/seller/SellerStoreAndPlanPages.jsx";
import { AdminDashboardPage } from "../features/admin/AdminDashboardPage.jsx";
import { AdminSellersPage } from "../features/admin/AdminSellersPage.jsx";
import { AdminSellerDetailPage } from "../features/admin/AdminSellerDetailPage.jsx";
import { AdminProductsPage } from "../features/admin/AdminProductsPage.jsx";
import { AdminProductDetailPage } from "../features/admin/AdminProductDetailPage.jsx";
import { AdminCategoriesPage } from "../features/admin/AdminCategoriesPage.jsx";
import { AdminOrdersPage } from "../features/admin/AdminOrdersPage.jsx";
import { AdminUsersPage } from "../features/admin/AdminUsersPage.jsx";
import { AdminAnalyticsPage } from "../features/admin/AdminAnalyticsPage.jsx";
import { AdminSettingsPage } from "../features/admin/AdminSettingsPage.jsx";

export const router = createBrowserRouter([
    {
        element: <GuestOnlyRoute />,
        children: [
            { path: "/login", element: <LoginPage /> },
            { path: "/register", element: <RegisterPage /> },
        ],
    },
    {
        element: <StorefrontLayout />,
        children: [
            { path: "/", element: <HomePage /> },
            { path: "/products", element: <ProductListPage /> },
            {
                path: "/products/slug/:slug",
                element: <ProductDetailPage bySlug />,
            },
            { path: "/products/:id", element: <ProductDetailPage /> },
            {
                element: <RoleRoute allowedRoles={["buyer"]} />,
                children: [
                    { path: "/cart", element: <CartPage /> },
                    { path: "/wishlist", element: <WishlistPage /> },
                    { path: "/checkout", element: <CheckoutPage /> },
                    { path: "/orders", element: <OrdersPage /> },
                    { path: "/orders/:id", element: <OrderDetailPage /> },
                ],
            },
            {
                element: <ProtectedRoute />,
                children: [
                    { path: "/account", element: <AccountPage /> },
                    { path: "/become-seller", element: <SellerApplicationPage /> },
                    { path: "/seller/apply", element: <SellerApplicationPage /> },
                    { path: "/seller/pending", element: <SellerPendingPage /> },
                ],
            },
            { path: "/unauthorized", element: <UnauthorizedPage /> },
            { path: "*", element: <NotFoundPage /> },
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
                    { path: "dashboard", element: <SellerDashboardPage /> },
                    { path: "products", element: <SellerProductsPage /> },
                    {
                        path: "products/new",
                        element: <SellerProductCreatePage />,
                    },
                    {
                        path: "products/:id/edit",
                        element: <SellerProductEditPage />,
                    },
                    { path: "inventory", element: <SellerInventoryPage /> },
                    { path: "orders", element: <SellerOrdersPage /> },
                    {
                        path: "orders/:id",
                        element: <SellerOrderDetailPage />,
                    },
                    { path: "analytics", element: <SellerAnalyticsPage /> },
                    { path: "store", element: <SellerStorePage /> },
                    { path: "profile", element: <SellerStorePage /> },
                    {
                        path: "subscription",
                        element: <SellerSubscriptionPage />,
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
                    { path: "dashboard", element: <AdminDashboardPage /> },
                    { path: "sellers", element: <AdminSellersPage /> },
                    { path: "sellers/:id", element: <AdminSellerDetailPage /> },
                    { path: "products", element: <AdminProductsPage /> },
                    {
                        path: "products/:id",
                        element: <AdminProductDetailPage />,
                    },
                    { path: "categories", element: <AdminCategoriesPage /> },
                    { path: "orders", element: <AdminOrdersPage /> },
                    { path: "users", element: <AdminUsersPage /> },
                    { path: "analytics", element: <AdminAnalyticsPage /> },
                    { path: "settings", element: <AdminSettingsPage /> },
                ],
            },
        ],
    },
]);
