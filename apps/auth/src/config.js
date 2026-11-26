import { createApiClient } from "@bluecycle/web-core";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const api = createApiClient(API_BASE_URL);

/** Where each role lands after a successful login. */
export const DASHBOARD_URLS = {
  Corporate: import.meta.env.VITE_CORPORATE_URL || "http://localhost:5176",
  NGO: import.meta.env.VITE_NGO_URL || "http://localhost:5177",
  Government: import.meta.env.VITE_GOVERNMENT_URL || "http://localhost:5178",
  Citizen: import.meta.env.VITE_CITIZEN_URL || "http://localhost:5179",
  Admin: import.meta.env.VITE_ADMIN_URL || "http://localhost:5180"
};

/** Roles a visitor can choose at signup (Admin accounts are created with a script). */
export const SIGNUP_ROLES = ["Corporate", "NGO", "Citizen", "Government"];
