/**
 * @bluecycle/web-core — shared helpers for the BlueCycle React apps.
 */
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Creates a small fetch wrapper bound to one API base URL.
 *
 *   const api = createApiClient("http://localhost:5004");
 *   const data = await api("/api/ngo/projects");
 *   await api("/api/ngo/projects", { method: "POST", body: { projectName: "..." } });
 *
 * - Plain-object bodies are sent as JSON; FormData is sent as-is.
 * - Non-2xx responses throw an Error carrying the server's `message`.
 * - Network failures throw an Error explaining which server could not be reached.
 */
export function createApiClient(baseUrl, defaultHeaders = {}) {
  return async function api(path, { method = "GET", body, headers = {} } = {}) {
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    const init = { method, headers: { ...defaultHeaders, ...headers } };

    if (body !== undefined) {
      if (isForm) {
        init.body = body;
      } else {
        init.headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(body);
      }
    }

    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, init);
    } catch {
      throw new Error(`Cannot reach the server at ${baseUrl}. Is it running?`);
    }

    const isJson = (response.headers.get("content-type") || "").includes("application/json");
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const error = new Error(data?.message || `Request failed (${response.status}).`);
      error.status = response.status;
      error.details = data?.details;
      throw error;
    }
    return data;
  };
}

/**
 * Loads data on mount and exposes { data, error, loading, reload }.
 *
 *   const { data, error, loading, reload } = useApi(() => api("/api/ngo/dashboard"));
 */
export function useApi(loader, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await loaderRef.current();
      setState({ data, error: null, loading: false });
      return data;
    } catch (error) {
      setState((prev) => ({ ...prev, error, loading: false }));
      return null;
    }
  }, []);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload };
}

/**
 * Sends the browser back to the login page.
 * (Each app runs on its own origin, so there is no shared client-side session to clear yet —
 * see docs/SECURITY.md for the planned token-based auth.)
 */
export function logout(authUrl) {
  window.location.href = authUrl;
}
