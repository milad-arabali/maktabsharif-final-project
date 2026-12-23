import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";
const API_BASE_URL = rawBaseUrl.replace(/\/api\/?$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (config.data instanceof FormData) {
      if (config.headers?.["Content-Type"]) {
        delete config.headers["Content-Type"];
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError<any>) => {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        console.warn("Session expired or unauthorized request");
      }
      const fieldErrors = error.response.data?.errors as Record<string, string> | undefined;
      const firstFieldError = fieldErrors ? Object.values(fieldErrors)[0] : undefined;
      const serverMsg = firstFieldError || error.response.data?.message;
      if (serverMsg && typeof serverMsg === "string") {
        error.message = serverMsg;
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
