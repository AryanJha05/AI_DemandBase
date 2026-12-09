import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

function extractErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Request failed. Please try again."
  );
}

// Authenticated Axios client for CRM/ABM endpoints
const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("marketpulse_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(extractErrorMessage(error)))
);

// Unauthenticated Axios client for public Module 4 Demo ERP website tracking
export const publicApiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json"
  }
});

publicApiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(extractErrorMessage(error)))
);

export default apiClient;
