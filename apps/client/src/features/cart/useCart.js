import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cartService } from "../../services/cart.service.js";
import { analyticsService } from "../../services/analytics.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { useAuth } from "../../hooks/useAuth.js";

export const useCart = () => {
    const { role } = useAuth();
    const isBuyer = role === "buyer";

    return useQuery({
        queryKey: queryKeys.cart.current,
        queryFn: cartService.getCart,
        enabled: isBuyer,
    });
};

export const useAddToCart = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: cartService.addItem,
        onSuccess: (updatedCart, variables) => {
            qc.setQueryData(queryKeys.cart.current, updatedCart);
            toast.success("Added to cart");
            void analyticsService.trackEvent({
                eventType: "cart_add",
                productId: variables.productId,
                metadata: {
                    variantId: variables.variantId,
                    quantity: variables.quantity,
                },
            });
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not add item to cart"));
        },
    });
};

export const useUpdateCartItem = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ itemId, quantity }) =>
            cartService.updateItem(itemId, quantity),
        onSuccess: (updatedCart) => {
            qc.setQueryData(queryKeys.cart.current, updatedCart);
            toast.success("Cart updated");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not update quantity"));
            void qc.invalidateQueries({ queryKey: queryKeys.cart.current });
        },
    });
};

export const useRemoveCartItem = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (itemId) => {
            const currentCart = qc.getQueryData(queryKeys.cart.current);
            const targetItem = (currentCart?.items || []).find(
                (item) => String(item._id) === String(itemId)
            );
            const updatedCart = await cartService.removeItem(itemId);
            return { updatedCart, targetItem };
        },
        onSuccess: ({ updatedCart, targetItem }) => {
            qc.setQueryData(queryKeys.cart.current, updatedCart);
            toast.success("Item removed from cart");
            const removedProductId =
                targetItem?.product?._id || targetItem?.product;
            if (removedProductId) {
                void analyticsService.trackEvent({
                    eventType: "cart_remove",
                    productId: String(removedProductId),
                    metadata: {
                        variantId: targetItem.variantId,
                        quantity: targetItem.quantity,
                    },
                });
            }
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not remove item"));
        },
    });
};

export const useClearCart = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: cartService.clearCart,
        onSuccess: () => {
            qc.setQueryData(queryKeys.cart.current, { items: [] });
            toast.success("Cart cleared");
        },
        onError: (error) => {
            toast.error(getApiErrorMessage(error, "Could not clear cart"));
        },
    });
};
