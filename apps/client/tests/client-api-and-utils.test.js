import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
    api,
    getApiErrorMessage,
    getApiFieldErrors,
    resolveApiBaseUrl,
} from "../src/lib/api.js";
import {
    createIdempotencyKey,
    formatCurrency,
    formatDate,
    formatNumber,
    getPostLoginPath,
} from "../src/lib/utils.js";
import { queryKeys } from "../src/lib/queryClient.js";
import { authService } from "../src/services/auth.service.js";
import { productService } from "../src/services/product.service.js";
import { cartService } from "../src/services/cart.service.js";
import { wishlistService } from "../src/services/wishlist.service.js";
import { orderService } from "../src/services/order.service.js";
import { sellerService } from "../src/services/seller.service.js";
import { sellerPortalService } from "../src/services/sellerPortal.service.js";
import { adminService } from "../src/services/admin.service.js";
import { categoryService } from "../src/services/category.service.js";
import { analyticsService } from "../src/services/analytics.service.js";
import { uploadService } from "../src/services/upload.service.js";

describe("Client Axios & Error Helpers", () => {
    it("configures Axios with credentials and CSRF header", () => {
        assert.equal(api.defaults.withCredentials, true);
        assert.equal(
            api.defaults.headers["X-Requested-With"],
            "XMLHttpRequest"
        );
    });

    it("resolves /api on deployed hosts even if VITE_API_URL points to localhost", () => {
        assert.equal(
            resolveApiBaseUrl(
                "http://localhost:5001/api",
                true,
                "marketsphere-28hs.onrender.com"
            ),
            "/api"
        );
        assert.equal(
            resolveApiBaseUrl(
                "http://localhost:5001/api",
                false,
                "localhost"
            ),
            "http://localhost:5001/api"
        );
        assert.equal(
            resolveApiBaseUrl(
                "https://api.example.com/api",
                true,
                "shop.example.com"
            ),
            "https://api.example.com/api"
        );
    });

    it("extracts readable messages and Zod flattened field errors", () => {
        const apiError = {
            response: {
                data: {
                    message: "Validation failed",
                    errors: {
                        fieldErrors: {
                            name: ["Name is required"],
                            price: ["Must be >= 0"],
                        },
                    },
                },
            },
        };

        assert.equal(getApiErrorMessage(apiError), "Validation failed");
        assert.deepEqual(getApiFieldErrors(apiError), {
            name: "Name is required",
            price: "Must be >= 0",
        });
        assert.equal(
            getApiErrorMessage({ message: "Network Error" }),
            "Unable to reach the server. Please check your connection."
        );
    });
});

describe("Client Utilities & Query Keys", () => {
    it("formats INR currency, numbers, dates, and unique idempotency keys", () => {
        assert.ok(formatCurrency(2499).includes("2,499"));
        assert.equal(formatNumber(1250), "1,250");
        assert.equal(formatDate(null), "—");

        const k1 = createIdempotencyKey();
        const k2 = createIdempotencyKey();
        assert.notEqual(k1, k2);
        assert.ok(k1.length >= 8);
    });

    it("generates stable query keys across modules", () => {
        assert.deepEqual(queryKeys.auth.me, ["auth", "me"]);
        assert.deepEqual(queryKeys.products.detail("123"), [
            "products",
            "detail",
            "123",
        ]);
        assert.deepEqual(queryKeys.admin.sellers({ status: "pending" }), [
            "admin",
            "sellers",
            { status: "pending" },
        ]);
    });

    it("resolves safe post-login redirect paths per user role", () => {
        assert.equal(getPostLoginPath("seller", { pathname: "/cart" }), "/seller");
        assert.equal(getPostLoginPath("seller", { pathname: "/orders/123" }), "/seller");
        assert.equal(getPostLoginPath("seller", { pathname: "/seller/orders" }), "/seller/orders");
        assert.equal(getPostLoginPath("buyer", { pathname: "/seller/dashboard" }), "/");
        assert.equal(getPostLoginPath("buyer", { pathname: "/admin" }), "/");
        assert.equal(
            getPostLoginPath("buyer", { pathname: "/products/123", search: "?sort=asc" }),
            "/products/123?sort=asc"
        );
        assert.equal(getPostLoginPath("admin", { pathname: "/cart" }), "/admin");
        assert.equal(getPostLoginPath("seller", { pathname: "/unauthorized" }), "/seller");
    });
});

describe("Client API Service Contracts", () => {
    it("sends Idempotency-Key header on checkout and calls exact backend paths", async (t) => {
        const calls = [];

        t.mock.method(api, "get", async (url, config) => {
            calls.push({ method: "GET", url, config });
            return { data: { success: true, user: {}, categories: [], orders: [], cart: {}, wishlist: {}, data: {}, sellers: [], products: [] } };
        });
        t.mock.method(api, "post", async (url, body, config) => {
            calls.push({ method: "POST", url, body, config });
            return { data: { success: true, order: { _id: "1" }, cart: {}, wishlist: {} } };
        });
        t.mock.method(api, "patch", async (url, body) => {
            calls.push({ method: "PATCH", url, body });
            return { data: { success: true, cart: {} } };
        });
        t.mock.method(api, "delete", async (url) => {
            calls.push({ method: "DELETE", url });
            return { data: { success: true, cart: {}, wishlist: {} } };
        });

        await authService.getCurrentUser();
        await categoryService.listCategories({ includeInactive: true });
        await productService.listProducts({ search: "watch", minPrice: 100, empty: "" });
        await cartService.addItem({ productId: "p1", variantId: "v1", quantity: 2 });
        await wishlistService.addProduct("p1");
        await orderService.checkout({
            shippingAddress: { fullName: "Test" },
            paymentMethod: "cod",
            idempotencyKey: "idem-abc-1234",
        });
        await sellerService.apply({ storeName: "My Store" });
        await sellerPortalService.adjustInventory({
            productId: "p1",
            variantId: "v1",
            change: 5,
            note: "restock",
        });
        await adminService.reviewProduct("p1", {
            action: "reject",
            rejectionReason: "Blurry photo",
        });

        assert.equal(calls[0].url, "/auth/me");
        assert.deepEqual(calls[1].config, { params: { includeInactive: "true" } });
        assert.deepEqual(calls[2].config, { params: { search: "watch", minPrice: 100 } });
        assert.equal(calls[5].url, "/orders/checkout");
        assert.deepEqual(calls[5].body, {
            shippingAddress: { fullName: "Test" },
            paymentMethod: "cod",
        });
        assert.equal(calls[5].config.headers["Idempotency-Key"], "idem-abc-1234");
        assert.equal(calls[7].url, "/seller/inventory/p1/v1/adjust");
        assert.equal(calls[8].url, "/admin/products/p1/review");
    });

    it("swallows analytics errors so shopping never breaks", async (t) => {
        t.mock.method(api, "post", async () => {
            throw new Error("Analytics service unavailable");
        });

        const res = await analyticsService.trackEvent({
            eventType: "product_view",
            productId: "507f1f77bcf86cd799439011",
        });
        assert.equal(res, null);
    });

    it("uploads seller logo and product images via multipart FormData endpoints and updates store logo", async (t) => {
        const calls = [];
        t.mock.method(api, "post", async (url, body, config) => {
            calls.push({ method: "POST", url, body, config });
            return {
                data: {
                    success: true,
                    image: { url: "https://res.cloudinary.com/demo/logo.png" },
                    images: [{ url: "https://res.cloudinary.com/demo/prod.png", alt: "prod" }],
                },
            };
        });
        t.mock.method(api, "patch", async (url, body) => {
            calls.push({ method: "PATCH", url, body });
            return { data: { success: true, seller: { logo: body.logo } } };
        });

        const fakeLogo = new Blob(["logo"], { type: "image/png" });
        const logoResult = await uploadService.uploadSellerLogo(fakeLogo);
        assert.equal(logoResult.url, "https://res.cloudinary.com/demo/logo.png");
        assert.equal(calls[0].url, "/uploads/seller-logo");
        assert.ok(calls[0].body instanceof FormData);

        const fakeProd = new Blob(["prod"], { type: "image/jpeg" });
        const prodResults = await uploadService.uploadProductImages([fakeProd]);
        assert.equal(prodResults.length, 1);
        assert.equal(calls[1].url, "/uploads/products");
        assert.ok(calls[1].body instanceof FormData);

        const updatedSeller = await sellerService.updateMyProfile({
            logo: "https://res.cloudinary.com/demo/logo.png",
        });
        assert.equal(calls[2].url, "/sellers/me");
        assert.equal(updatedSeller.logo, "https://res.cloudinary.com/demo/logo.png");
    });

    it("lists all marketplace users via /admin/users with clean filters", async (t) => {
        let capturedCall = null;
        t.mock.method(api, "get", async (url, config) => {
            capturedCall = { url, config };
            return { data: { success: true, users: [], pagination: { total: 0 } } };
        });

        await adminService.listUsers({
            page: 2,
            role: "buyer",
            search: "asha",
            status: "",
        });
        assert.equal(capturedCall.url, "/admin/users");
        assert.deepEqual(capturedCall.config, {
            params: { page: 2, role: "buyer", search: "asha" },
        });
    });

    it("uploads category image and sends category approval review", async (t) => {
        const calls = [];
        t.mock.method(api, "post", async (url, body) => {
            calls.push({ method: "POST", url, body });
            return {
                data: {
                    success: true,
                    image: { url: "https://res.cloudinary.com/demo/cat.jpg" },
                },
            };
        });
        t.mock.method(api, "patch", async (url, body) => {
            calls.push({ method: "PATCH", url, body });
            return { data: { success: true, category: { isActive: true } } };
        });

        const fakeCat = new Blob(["cat"], { type: "image/jpeg" });
        const catRes = await uploadService.uploadCategoryImage(fakeCat);
        assert.equal(catRes.url, "https://res.cloudinary.com/demo/cat.jpg");
        assert.equal(calls[0].url, "/uploads/categories");
        assert.ok(calls[0].body instanceof FormData);

        await categoryService.reviewCategory("cat-1", "approve");
        assert.equal(calls[1].url, "/categories/cat-1/review");
        assert.deepEqual(calls[1].body, { action: "approve" });
    });

    it("calls forgot-password and reset-password auth endpoints", async (t) => {
        const calls = [];
        t.mock.method(api, "post", async (url, body) => {
            calls.push({ url, body });
            return { data: { success: true, message: "OK" } };
        });

        await authService.forgotPassword("buyer@example.com");
        await authService.resetPassword({
            token: "abc123tokenvalue",
            password: "NewPassword123!",
        });

        assert.equal(calls[0].url, "/auth/forgot-password");
        assert.deepEqual(calls[0].body, { email: "buyer@example.com" });
        assert.equal(calls[1].url, "/auth/reset-password");
        assert.deepEqual(calls[1].body, {
            token: "abc123tokenvalue",
            password: "NewPassword123!",
        });
    });

    it("calls analytics range, inventory history, admin orders, and seller plan endpoints", async (t) => {
        const calls = [];

        t.mock.method(api, "get", async (url, config) => {
            calls.push({ method: "GET", url, config });
            return { data: { success: true, data: {}, orders: [], plans: [] } };
        });
        t.mock.method(api, "post", async (url, body) => {
            calls.push({ method: "POST", url, body });
            return { data: { success: true, seller: {} } };
        });

        await analyticsService.getSellerAnalytics({ range: "7d", startDate: "" });
        await analyticsService.getAdminAnalytics({ startDate: "2026-01-01", endDate: "2026-01-31" });
        await sellerPortalService.getInventoryHistory({ page: 1, changeType: "restock" });
        await adminService.listOrders({ page: 2, paymentStatus: "paid" });
        await sellerService.listPlans();
        await sellerPortalService.changePlan("plan-pro-1");

        assert.equal(calls[0].url, "/seller/analytics");
        assert.deepEqual(calls[0].config, { params: { range: "7d" } });
        assert.equal(calls[1].url, "/admin/analytics");
        assert.deepEqual(calls[1].config, {
            params: { startDate: "2026-01-01", endDate: "2026-01-31" },
        });
        assert.equal(calls[2].url, "/seller/inventory/history");
        assert.deepEqual(calls[2].config, {
            params: { page: 1, changeType: "restock" },
        });
        assert.equal(calls[3].url, "/admin/orders");
        assert.deepEqual(calls[3].config, {
            params: { page: 2, paymentStatus: "paid" },
        });
        assert.equal(calls[4].url, "/sellers/plans");
        assert.equal(calls[5].url, "/seller/plan");
        assert.deepEqual(calls[5].body, { planId: "plan-pro-1" });
    });
});
