import { lazy } from "react";

export const LoginPage = lazy(() =>
    import("../features/auth/LoginPage.jsx").then((m) => ({
        default: m.LoginPage,
    }))
);
export const RegisterPage = lazy(() =>
    import("../features/auth/RegisterPage.jsx").then((m) => ({
        default: m.RegisterPage,
    }))
);
export const ForgotPasswordPage = lazy(() =>
    import("../features/auth/ForgotPasswordPage.jsx").then((m) => ({
        default: m.ForgotPasswordPage,
    }))
);
export const ResetPasswordPage = lazy(() =>
    import("../features/auth/ResetPasswordPage.jsx").then((m) => ({
        default: m.ResetPasswordPage,
    }))
);
export const AccountPage = lazy(() =>
    import("../features/buyer/AccountPage.jsx").then((m) => ({
        default: m.AccountPage,
    }))
);
export const CartPage = lazy(() =>
    import("../features/cart/CartPage.jsx").then((m) => ({
        default: m.CartPage,
    }))
);
export const WishlistPage = lazy(() =>
    import("../features/wishlist/WishlistPage.jsx").then((m) => ({
        default: m.WishlistPage,
    }))
);
export const CheckoutPage = lazy(() =>
    import("../features/orders/CheckoutPage.jsx").then((m) => ({
        default: m.CheckoutPage,
    }))
);
export const OrdersPage = lazy(() =>
    import("../features/orders/OrdersPage.jsx").then((m) => ({
        default: m.OrdersPage,
    }))
);
export const OrderDetailPage = lazy(() =>
    import("../features/orders/OrderDetailPage.jsx").then((m) => ({
        default: m.OrderDetailPage,
    }))
);

export const SellerApplicationPage = lazy(() =>
    import("../features/seller/SellerApplicationPage.jsx").then((m) => ({
        default: m.SellerApplicationPage,
    }))
);
export const SellerPendingPage = lazy(() =>
    import("../features/seller/SellerPendingPage.jsx").then((m) => ({
        default: m.SellerPendingPage,
    }))
);
export const SellerDashboardPage = lazy(() =>
    import("../features/seller/SellerDashboardPage.jsx").then((m) => ({
        default: m.SellerDashboardPage,
    }))
);
export const SellerProductsPage = lazy(() =>
    import("../features/seller/SellerProductsPage.jsx").then((m) => ({
        default: m.SellerProductsPage,
    }))
);
export const SellerProductCreatePage = lazy(() =>
    import("../features/seller/SellerProductPages.jsx").then((m) => ({
        default: m.SellerProductCreatePage,
    }))
);
export const SellerProductEditPage = lazy(() =>
    import("../features/seller/SellerProductPages.jsx").then((m) => ({
        default: m.SellerProductEditPage,
    }))
);
export const SellerInventoryPage = lazy(() =>
    import("../features/seller/SellerInventoryPage.jsx").then((m) => ({
        default: m.SellerInventoryPage,
    }))
);
export const SellerOrdersPage = lazy(() =>
    import("../features/seller/SellerOrdersPage.jsx").then((m) => ({
        default: m.SellerOrdersPage,
    }))
);
export const SellerOrderDetailPage = lazy(() =>
    import("../features/seller/SellerOrderDetailPage.jsx").then((m) => ({
        default: m.SellerOrderDetailPage,
    }))
);
export const SellerAnalyticsPage = lazy(() =>
    import("../features/seller/SellerAnalyticsPage.jsx").then((m) => ({
        default: m.SellerAnalyticsPage,
    }))
);
export const SellerStorePage = lazy(() =>
    import("../features/seller/SellerStoreAndPlanPages.jsx").then((m) => ({
        default: m.SellerStorePage,
    }))
);
export const SellerSubscriptionPage = lazy(() =>
    import("../features/seller/SellerStoreAndPlanPages.jsx").then((m) => ({
        default: m.SellerSubscriptionPage,
    }))
);

export const AdminDashboardPage = lazy(() =>
    import("../features/admin/AdminDashboardPage.jsx").then((m) => ({
        default: m.AdminDashboardPage,
    }))
);
export const AdminSellersPage = lazy(() =>
    import("../features/admin/AdminSellersPage.jsx").then((m) => ({
        default: m.AdminSellersPage,
    }))
);
export const AdminSellerDetailPage = lazy(() =>
    import("../features/admin/AdminSellerDetailPage.jsx").then((m) => ({
        default: m.AdminSellerDetailPage,
    }))
);
export const AdminProductsPage = lazy(() =>
    import("../features/admin/AdminProductsPage.jsx").then((m) => ({
        default: m.AdminProductsPage,
    }))
);
export const AdminProductDetailPage = lazy(() =>
    import("../features/admin/AdminProductDetailPage.jsx").then((m) => ({
        default: m.AdminProductDetailPage,
    }))
);
export const AdminCategoriesPage = lazy(() =>
    import("../features/admin/AdminCategoriesPage.jsx").then((m) => ({
        default: m.AdminCategoriesPage,
    }))
);
export const AdminOrdersPage = lazy(() =>
    import("../features/admin/AdminOrdersPage.jsx").then((m) => ({
        default: m.AdminOrdersPage,
    }))
);
export const AdminUsersPage = lazy(() =>
    import("../features/admin/AdminUsersPage.jsx").then((m) => ({
        default: m.AdminUsersPage,
    }))
);
export const AdminAnalyticsPage = lazy(() =>
    import("../features/admin/AdminAnalyticsPage.jsx").then((m) => ({
        default: m.AdminAnalyticsPage,
    }))
);
export const AdminSettingsPage = lazy(() =>
    import("../features/admin/AdminSettingsPage.jsx").then((m) => ({
        default: m.AdminSettingsPage,
    }))
);
