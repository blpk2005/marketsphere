import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
                const status = error?.response?.status;
                if (status && [400, 401, 403, 404, 409].includes(status)) {
                    return false;
                }
                return failureCount < 1;
            },
        },
        mutations: {
            retry: false,
        },
    },
});

export const queryKeys = {
    auth: {
        me: ["auth", "me"],
    },
    categories: {
        all: (includeInactive = false) => ["categories", { includeInactive }],
    },
    products: {
        list: (params) => ["products", "list", params],
        detail: (id) => ["products", "detail", id],
        bySlug: (slug) => ["products", "slug", slug],
        mine: (params) => ["products", "mine", params],
    },
    cart: {
        current: ["cart"],
    },
    wishlist: {
        current: ["wishlist"],
    },
    orders: {
        mine: ["orders", "mine"],
        detail: (id) => ["orders", "detail", id],
    },
    seller: {
        me: ["seller", "me"],
        dashboard: ["seller", "dashboard"],
        orders: (params) => ["seller", "orders", params],
        inventoryHistory: (params) => ["seller", "inventory-history", params],
        plans: ["seller", "plans"],
        analytics: ["seller", "analytics"],
    },
    admin: {
        sellerApplications: (params) => ["admin", "seller-applications", params],
        sellers: (params) => ["admin", "sellers", params],
        users: (params) => ["admin", "users", params],
        orders: (params) => ["admin", "orders", params],
        pendingProducts: (params) => ["admin", "pending-products", params],
        analytics: ["admin", "analytics"],
    },
};
