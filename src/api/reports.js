import api from "./axios";

export const getRevenueByDay = (date) =>
  api.get("/reports/revenue/day", { params: { date } });
export const getRevenueByMonth = (month) =>
  api.get("/reports/revenue/month", { params: { month } });
export const getTopProducts = (startDate, endDate) =>
  api.get("/reports/top-products", { params: { startDate, endDate } });
export const getInventorySummary = () => api.get("/reports/inventory-summary");
