import { useQuery } from "@tanstack/react-query";
import { productService } from "../../services/product.service.js";
import { categoryService } from "../../services/category.service.js";
import { queryKeys } from "../../lib/queryClient.js";

export const useCategories = () => {
    return useQuery({
        queryKey: queryKeys.categories.all(false),
        queryFn: () => categoryService.listCategories(),
        staleTime: 5 * 60 * 1000,
    });
};

export const useProducts = (params = {}, options = {}) => {
    return useQuery({
        queryKey: queryKeys.products.list(params),
        queryFn: () => productService.listProducts(params),
        ...options,
    });
};

export const useProduct = (idOrSlug, { bySlug = false } = {}) => {
    return useQuery({
        queryKey: bySlug
            ? queryKeys.products.bySlug(idOrSlug)
            : queryKeys.products.detail(idOrSlug),
        queryFn: () =>
            bySlug
                ? productService.getProductBySlug(idOrSlug)
                : productService.getProductById(idOrSlug),
        enabled: Boolean(idOrSlug),
    });
};
