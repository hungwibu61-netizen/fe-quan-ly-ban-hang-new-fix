import api from "./axios";

export const openShift = (data) => api.post("/shifts/open", data);
export const closeShift = (data) => api.post("/shifts/close", data);
export const getCurrentShift = () => api.get("/shifts/current");
export const getShiftHistory = () => api.get("/shifts/history");
