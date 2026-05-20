import api from "./axios";

export const getOrders = (params) => api.get("/orders", { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const createOrder = (data) => api.post("/orders", data);
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);
