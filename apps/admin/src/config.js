import { createApiClient } from "@bluecycle/web-core";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5007";
export const AUTH_URL = import.meta.env.VITE_AUTH_URL || "http://localhost:5174";

// The admin API expects this header on every request (placeholder auth — see docs/SECURITY.md).
export const api = createApiClient(API_BASE_URL, { "x-admin-role": "ADMIN" });
