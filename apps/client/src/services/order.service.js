import { api } from "../lib/api.js";

export const orderService = {
    async checkout({ shippingAddress, idempotencyKey }) {
        const { data } = await api.post(
            "/orders/checkout",
            { shippingAddress },
            {
                headers: {
                    "Idempotency-Key": idempotencyKey,
                },
            }
        );
        return data.order;
    },

    async getMyOrders() {
        const { data } = await api.get("/orders/my-orders");
        return data.orders;
    },

    async getOrderById(id) {
        const { data } = await api.get(`/orders/${id}`);
        return data.order;
    },
};
