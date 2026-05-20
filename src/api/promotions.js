import api from "./axios";

// export const getActive = () => api.get("/promotions/active");
// export const getById = (id) => api.get(`/promotions/${id}`);
// export const createPromotion = (data) => api.post("/promotions", data);
// export const updatePromotion = (id, data) => api.put(`/promotions/${id}`, data);

export const getActive = () => api.get("/promotions/active");
export const getById = (id) => api.get(`/promotions/${id}`);
export const create = (data) => api.post("/promotions", data);
export const update = (id, data) => api.put(`/promotions/${id}`, data);
export const getAll = () => api.get("/promotions");
