import api from "./axios";

export const getStockImports = (params) =>
  api.get("/stock-imports", { params });

export const getStockImportById = (id) => api.get(`/stock-imports/${id}`);

export const createStockImport = (data) => api.post("/stock-imports", data);

// === KHAI BÁO THÊM API GỌI LÊN SERVER ĐỂ XÁC NHẬN ===
export const completeStockImport = (id) =>
  api.put(`/stock-imports/${id}/complete`);
