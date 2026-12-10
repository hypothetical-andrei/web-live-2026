export function createNotesApi({ baseUrl = "", fetchImpl = fetch } = {}) {
  async function request(path, options) {
    const response = await fetchImpl(`${baseUrl}${path}`, options);
    const body = await response.json();
    if (!response.ok)
      throw Object.assign(new Error("notes request failed"), {
        status: response.status,
        code: body.error?.code,
      });
    return body.data;
  }
  return {
    list: ({ signal } = {}) => request("/api/notes", { signal }),
    get: (id, { signal } = {}) =>
      request(`/api/notes/${encodeURIComponent(id)}`, { signal }),
  };
}
