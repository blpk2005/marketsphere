import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { wishlistService } from "../../services/wishlist.service.js";
import { analyticsService } from "../../services/analytics.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { useAuth } from "../../hooks/useAuth.js";

export const useWishlist = () => {
    const { role } = useAuth();
    const isBuyer = role === "buyer";

    return useQuery({
        queryKey: queryKeys.wishlist.current,
        queryFn: wishlistService.getWishlist,
        enabled: isBuyer,
    });
};

export const useToggleWishlist = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, isWishlisted }) => {
            if (isWishlisted) {
                return wishlistService.removeProduct(productId);
            }
            return wishlistService.addProduct(productId);
        },
        onMutate: async ({ productId, isWishlisted, product }) => {
            await qc.cancelQueries({ queryKey: queryKeys.wishlist.current });
            const previous = qc.getQueryData(queryKeys.wishlist.current);

            if (previous) {
                const nextProducts = isWishlisted
                    ? previous.products.filter(
                          (item) => String(item._id) !== String(productId)
                      )
                    : product
                      ? [...previous.products, product]
                      : previous.products;

                qc.setQueryData(queryKeys.wishlist.current, {
                    ...previous,
                    products: nextProducts,
                });
            }

            return { previous };
        },
        onSuccess: (updatedWishlist, { productId, isWishlisted }) => {
            qc.setQueryData(queryKeys.wishlist.current, updatedWishlist);
            if (isWishlisted) {
                toast.success("Removed from wishlist");
            } else {
                toast.success("Saved to wishlist");
                void analyticsService.trackEvent({
                    eventType: "wishlist_add",
                    productId,
                });
            }
        },
        onError: (error, _variables, context) => {
            if (context?.previous) {
                qc.setQueryData(queryKeys.wishlist.current, context.previous);
            }
            toast.error(getApiErrorMessage(error, "Could not update wishlist"));
        },
    });
};
