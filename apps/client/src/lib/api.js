import axios from "axios";

export const resolveApiBaseUrl = (
    configuredUrl = import.meta.env?.VITE_API_URL,
    isProd = Boolean(import.meta.env?.PROD),
    hostname = typeof window !== "undefined" ? window.location.hostname : ""
) => {
    const trimmed = configuredUrl?.trim();
    const isLocalHost =
        !hostname || hostname === "localhost" || hostname === "127.0.0.1";

    if (!isLocalHost) {
        if (
            !trimmed ||
            trimmed.includes("localhost") ||
            trimmed.includes("127.0.0.1")
        ) {
            return "/api";
        }
        return trimmed;
    }

    return trimmed || (isProd ? "/api" : "http://localhost:5001/api");
};

const API_BASE_URL = resolveApiBaseUrl();

export const UNAUTHORIZED_EVENT = "marketsphere:unauthorized";

export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
});

api.interceptors.request.use((config) => {
    if (
        typeof FormData !== "undefined" &&
        config.data instanceof FormData &&
        config.headers
    ) {
        delete config.headers["Content-Type"];
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const requestUrl = error.config?.url || "";

        if (
            status === 401 &&
            !requestUrl.includes("/auth/me") &&
            !requestUrl.includes("/auth/login") &&
            !requestUrl.includes("/auth/register")
        ) {
            window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
        }

        return Promise.reject(error);
    }
);

/**
 * Extracts a human-readable message from an Axios/API error.
 */
export const getApiErrorMessage = (
    error,
    fallback = "Something went wrong. Please try again."
) => {
    if (!error) return fallback;
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (error.message === "Network Error") {
        return "Unable to reach the server. Please check your connection.";
    }
    return error.message || fallback;
};

/**
 * Extracts Zod flattened field errors (`errors.fieldErrors`) or Mongoose field errors.
 */
export const getApiFieldErrors = (error) => {
    const errors = error?.response?.data?.errors;
    if (!errors) return {};

    if (errors.fieldErrors && typeof errors.fieldErrors === "object") {
        return Object.fromEntries(
            Object.entries(errors.fieldErrors)
                .filter(([, messages]) => Array.isArray(messages) && messages.length > 0)
                .map(([field, messages]) => [field, messages[0]])
        );
    }

    if (typeof errors === "object") {
        return Object.fromEntries(
            Object.entries(errors).map(([field, msg]) => [
                field,
                Array.isArray(msg) ? msg[0] : String(msg),
            ])
        );
    }

    return {};
};
