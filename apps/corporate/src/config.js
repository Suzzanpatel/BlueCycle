import { createApiClient } from "@bluecycle/web-core";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5003";
export const AUTH_URL = import.meta.env.VITE_AUTH_URL || "http://localhost:5174";

export const api = createApiClient(API_BASE_URL);
