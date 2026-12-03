import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { sellerService } from "../../services/seller.service.js";
import { sellerPortalService } from "../../services/sellerPortal.service.js";
import { productService } from "../../services/product.service.js";
import { analyticsService } from "../../services/analytics.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { useAuth } from "../../hooks/useAuth.js";

export const useSellerProfile = () => {
    const { isAuthenticated, role } = useAuth();
    const enabled = isAuthenticated && (role === "buyer" || role === "seller");

    return useQuery({
        queryKey: queryKeys.seller.me,
        queryFn: async () => {
            try {
                return await sellerService.getMyProfile();
            } catch (error) {
                if (error?.response?.status === 404) {
                    return null;
                }
                throw error;
            }
        },
        enabled,
    });
};

export const useApplyAsSeller = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: sellerService.apply,
        onSuccess: async (data) => {
            qc.setQueryData(queryKeys.seller.me, data.seller);
            await qc.invalidateQueries({ queryKey: queryKeys.auth.me });
            await qc.invalidateQueries({ queryKey: queryKeys.seller.me });
            toast.success(
                data.message || "Seller application submitted for review"
            );
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not submit seller application")
            );
        },
    });
};

export const useUpdateSellerProfile = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: sellerService.updateMyProfile,
        onSuccess: async (seller) => {
            qc.setQueryData(queryKeys.seller.me, seller);
            await qc.invalidateQueries({ queryKey: queryKeys.seller.me });
            toast.success("Store profile updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update store profile")
            );
        },
    });
};

export const useSellerDashboard = () => {
    return useQuery({
        queryKey: queryKeys.seller.dashboard,
        queryFn: sellerPortalService.getDashboard,
    });
};

export const useSellerProducts = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.products.mine(params),
        queryFn: () => productService.listMyProducts(params),
    });
};

export const useSellerProductById = (productId) => {
    return useQuery({
        queryKey: ["seller", "product-lookup", productId],
        queryFn: async () => {
            // Backend has no GET /products/my-products/:id; search seller's pages so non-active listings load too.
            let page = 1;
            let totalPages = 1;
            while (page <= totalPages) {
                const res = await productService.listMyProducts({
                    page,
                    limit: 50,
                });
                const found = (res.products || []).find(
                    (p) => String(p._id) === String(productId)
                );
                if (found) return found;
                totalPages = res.pagination?.totalPages || 1;
                page += 1;
            }
            return null;
        },
        enabled: Boolean(productId),
    });
};

export const useCreateSellerProduct = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: productService.createProduct,
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            toast.success(data.message || "Product submitted for approval");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not create product"));
        },
    });
};

export const useUpdateSellerProduct = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }) => productService.updateProduct(id, payload),
        onSuccess: (data, variables) => {
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({
                queryKey: ["seller", "product-lookup", variables.id],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            toast.success(data.message || "Product updated successfully");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not update product"));
        },
    });
};

export const useUpdateSellerProductStatus = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }) =>
            productService.updateProductStatus(id, status),
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            toast.success(data.message || "Product status updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update product status")
            );
        },
    });
};

export const useArchiveSellerProduct = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (id) => productService.archiveProduct(id),
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            toast.success(data.message || "Product archived");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not archive product"));
        },
    });
};

export const useAdjustInventory = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: sellerPortalService.adjustInventory,
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            void qc.invalidateQueries({
                queryKey: ["seller", "inventory-history"],
            });
            toast.success(data.message || "Inventory adjusted");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not adjust inventory")
            );
        },
    });
};

export const useSellerOrders = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.seller.orders(params),
        queryFn: () => sellerPortalService.getOrders(params),
    });
};

export const useSellerOrderDetails = (orderId) => {
    return useQuery({
        queryKey: ["seller", "order-lookup", orderId],
        queryFn: async () => {
            // Backend has no GET /seller/orders/:id; scan seller order pages cleanly.
            let page = 1;
            let pages = 1;
            while (page <= pages) {
                const data = await sellerPortalService.getOrders({
                    page,
                    limit: 50,
                });
                const found = (data.orders || []).find(
                    (o) => String(o._id) === String(orderId)
                );
                if (found) return found;
                pages = data.pagination?.pages || 1;
                page += 1;
            }
            return null;
        },
        enabled: Boolean(orderId),
    });
};

export const useUpdateFulfillmentStatus = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: sellerPortalService.updateOrderItemStatus,
        onSuccess: (data, variables) => {
            void qc.invalidateQueries({ queryKey: ["seller", "orders"] });
            void qc.invalidateQueries({
                queryKey: ["seller", "order-lookup", variables.orderId],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            void qc.invalidateQueries({ queryKey: ["products", "mine"] });
            void qc.invalidateQueries({
                queryKey: ["seller", "inventory-history"],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.analytics });
            toast.success(data.message || "Fulfillment status updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(
                    error,
                    "Could not update fulfillment status"
                )
            );
        },
    });
};

export const useSellerInventoryHistory = (params = {}, options = {}) => {
    return useQuery({
        queryKey: queryKeys.seller.inventoryHistory(params),
        queryFn: () => sellerPortalService.getInventoryHistory(params),
        ...options,
    });
};

export const useSellerAnalytics = (params = {}, options = {}) => {
    return useQuery({
        queryKey: [...queryKeys.seller.analytics, params],
        queryFn: () => analyticsService.getSellerAnalytics(params),
        ...options,
    });
};

export const useSellerPlans = () => {
    return useQuery({
        queryKey: queryKeys.seller.plans,
        queryFn: sellerService.listPlans,
    });
};

export const useChangeSellerPlan = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (planId) => sellerPortalService.changePlan(planId),
        onSuccess: (data) => {
            if (data?.seller) {
                qc.setQueryData(queryKeys.seller.me, data.seller);
            }
            void qc.invalidateQueries({ queryKey: queryKeys.seller.me });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.analytics });
            void qc.invalidateQueries({ queryKey: queryKeys.seller.dashboard });
            toast.success(data.message || "Subscription plan updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update subscription plan")
            );
        },
    });
};
