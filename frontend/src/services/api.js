import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8001",
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

const apiKey = import.meta.env.VITE_API_KEY;
if (apiKey) {
  api.defaults.headers.common["X-API-Key"] = apiKey;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = "Unable to reach the backend API.";
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.detail) {
      message =
        typeof error.response.data.detail === "string"
          ? error.response.data.detail
          : "Request validation failed.";
    } else if (error.message) {
      message = error.message;
    }
    error.userMessage = message;
    return Promise.reject(error);
  }
);

export default api;
