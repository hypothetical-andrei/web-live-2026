// Erorile HTTP au un răspuns; erorile de transport nu au. Anularea rămâne separată.
export function failure(error) {
  return {
    kind: error.kind ?? "unexpected",
    code: error.code ?? "unexpected",
    status: error.status ?? null,
  };
}
export function createApi({ baseUrl = "", fetchImpl = fetch } = {}) {
  return {
    async get(resource, scenario = "ok", { signal } = {}) {
      let response;
      try {
        response = await fetchImpl(
          `${baseUrl}/api/${resource}?scenario=${encodeURIComponent(scenario)}`,
          { signal },
        );
      } catch (error) {
        if (error.name === "AbortError") throw error;
        throw Object.assign(new Error("No HTTP response"), {
          kind: "transport",
          code: "request_failed",
        });
      }
      let body;
      try {
        body = await response.json();
      } catch (error) {
        if (error.name === "AbortError") throw error;
        throw Object.assign(new Error("Invalid response"), {
          kind: response.ok ? "protocol" : "http",
          code: "invalid_json",
          status: response.status,
        });
      }
      if (!response.ok)
        throw Object.assign(new Error("HTTP failure"), {
          kind: "http",
          code: body.error?.code ?? "http_error",
          status: response.status,
        });
      if (!Object.hasOwn(body ?? {}, "data"))
        throw Object.assign(new Error("Missing data"), {
          kind: "protocol",
          code: "invalid_response",
          status: response.status,
        });
      return body.data;
    },
  };
}
