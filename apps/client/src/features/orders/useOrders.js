import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { orderService } from "../../services/order.service.js";
import { queryKeys } from "../../lib/queryClient.js";
import { getApiErrorMessage } from "../../lib/api.js";
import { useAuth } from "../../hooks/useAuth.js";

export const useOrders = () => {
    const { role } = useAuth();

    return useQuery({
        queryKey: queryKeys.orders.mine,
        queryFn: orderService.getMyOrders,
        enabled: role === "buyer",
    });
};

export const useOrderDetails = (orderId) => {
    const { role } = useAuth();

    return useQuery({
        queryKey: queryKeys.orders.detail(orderId),
        queryFn: () => orderService.getOrderById(orderId),
        enabled: role === "buyer" && Boolean(orderId),
    });
};

export const useCheckout = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: orderService.checkout,
        onSuccess: (order) => {
            qc.setQueryData(queryKeys.cart.current, { items: [] });
            qc.setQueryData(queryKeys.orders.detail(order._id), order);
            void qc.invalidateQueries({ queryKey: queryKeys.cart.current });
            void qc.invalidateQueries({ queryKey: queryKeys.orders.mine });
            toast.success(`Order ${order.orderNumber} placed!`);
        },
        onError: (error) => {
            toast.error(
                getApiErrorMessage(error, "Checkout failed. Please try again.")
            );
        },
    });
};
