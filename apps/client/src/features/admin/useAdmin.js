import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminService } from "../../services/admin.service.js";
import { analyticsService } from "../../services/analytics.service.js";
import { categoryService } from "../../services/category.service.js";
import { productService } from "../../services/product.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { getApiErrorMessage } from "../../lib/api.js";

export const useAdminAnalytics = (params = {}) => {
    return useQuery({
        queryKey: [...queryKeys.admin.analytics, params],
        queryFn: () => analyticsService.getAdminAnalytics(params),
    });
};

export const useSellerApplications = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.admin.sellerApplications(params),
        queryFn: () => adminService.listSellerApplications(params),
    });
};

export const useAdminSellers = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.admin.sellers(params),
        queryFn: () => adminService.listSellers(params),
    });
};

export const useAdminUsers = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.admin.users(params),
        queryFn: () => adminService.listUsers(params),
    });
};

export const useAdminOrders = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.admin.orders(params),
        queryFn: () => adminService.listOrders(params),
    });
};

export const useAdminSellerById = (sellerId) => {
    return useQuery({
        queryKey: ["admin", "seller-detail", sellerId],
        queryFn: async () => {
            // Backend has no GET /admin/sellers/:id; scan paginated seller list.
            let page = 1;
            let totalPages = 1;
            while (page <= totalPages) {
                const res = await adminService.listSellers({ page, limit: 50 });
                const found = (res.sellers || []).find(
                    (s) => String(s._id) === String(sellerId)
                );
                if (found) return found;
                totalPages = res.pagination?.totalPages || 1;
                page += 1;
            }
            return null;
        },
        enabled: Boolean(sellerId),
    });
};

export const useReviewSellerApplication = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, action }) =>
            adminService.reviewSellerApplication(id, action),
        onSuccess: (data, variables) => {
            void qc.invalidateQueries({
                queryKey: ["admin", "seller-applications"],
            });
            void qc.invalidateQueries({ queryKey: ["admin", "sellers"] });
            void qc.invalidateQueries({
                queryKey: ["admin", "seller-detail", variables.id],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.admin.analytics });
            toast.success(data.message || "Seller application updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not review seller application")
            );
        },
    });
};

export const useUpdateSellerStatus = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }) =>
            adminService.updateSellerStatus(id, status),
        onSuccess: (data, variables) => {
            void qc.invalidateQueries({ queryKey: ["admin", "sellers"] });
            void qc.invalidateQueries({
                queryKey: ["admin", "seller-detail", variables.id],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.admin.analytics });
            toast.success(data.message || "Seller status updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update seller status")
            );
        },
    });
};

export const useUpdateUserStatus = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, isActive }) =>
            adminService.updateUserStatus(id, isActive),
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["admin", "users"] });
            void qc.invalidateQueries({ queryKey: ["admin", "sellers"] });
            void qc.invalidateQueries({ queryKey: ["admin", "seller-detail"] });
            void qc.invalidateQueries({ queryKey: queryKeys.admin.analytics });
            toast.success(data.message || "User status updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update user status")
            );
        },
    });
};

export const usePendingProducts = (params = {}) => {
    return useQuery({
        queryKey: queryKeys.admin.pendingProducts(params),
        queryFn: () => adminService.listPendingProducts(params),
    });
};

export const useAdminProductById = (productId) => {
    return useQuery({
        queryKey: ["admin", "product-detail", productId],
        queryFn: async () => {
            let page = 1;
            let totalPages = 1;
            while (page <= totalPages) {
                const res = await adminService.listPendingProducts({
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
            // Fallback to public active product detail endpoint if already approved
            try {
                return await productService.getProductById(productId);
            } catch {
                return null;
            }
        },
        enabled: Boolean(productId),
    });
};

export const useReviewProduct = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, action, rejectionReason }) =>
            adminService.reviewProduct(id, { action, rejectionReason }),
        onSuccess: (data, variables) => {
            void qc.invalidateQueries({
                queryKey: ["admin", "pending-products"],
            });
            void qc.invalidateQueries({
                queryKey: ["admin", "product-detail", variables.id],
            });
            void qc.invalidateQueries({ queryKey: queryKeys.admin.analytics });
            void qc.invalidateQueries({ queryKey: ["products"] });
            toast.success(data.message || "Product reviewed");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not review product")
            );
        },
    });
};

export const useAdminCategories = () => {
    return useQuery({
        queryKey: queryKeys.categories.all(true),
        queryFn: () => categoryService.listCategories({ includeInactive: true }),
    });
};

export const useCreateCategory = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: categoryService.createCategory,
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["categories"] });
            toast.success(data.message || "Category created");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not create category")
            );
        },
    });
};

export const useUpdateCategory = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }) =>
            categoryService.updateCategory(id, payload),
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["categories"] });
            toast.success(data.message || "Category updated");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not update category")
            );
        },
    });
};

export const useReviewCategory = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, action }) =>
            categoryService.reviewCategory(id, action),
        onSuccess: (data) => {
            void qc.invalidateQueries({ queryKey: ["categories"] });
            void qc.invalidateQueries({ queryKey: ["products"] });
            void qc.invalidateQueries({
                queryKey: ["admin", "pending-products"],
            });
            toast.success(data.message || "Category review saved");
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Could not review category")
            );
        },
    });
};
