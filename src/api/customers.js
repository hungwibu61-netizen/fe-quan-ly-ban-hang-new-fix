import api from "./axios";

export const getCustomers = (params) => api.get("/customers", { params });
export const findByPhone = (phone) => api.get(`/customers/phone/${phone}`);
export const createCustomer = (data) => api.post("/customers", data);
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data);
