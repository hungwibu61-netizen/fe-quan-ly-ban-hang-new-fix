import axios from "axios";

const instance = axios.create({
  baseURL: "/api/v1",
  timeout: 10000,
});

// Tự động gắn token vào mọi request
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Tự động redirect về login nếu token hết hạn
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default instance;
