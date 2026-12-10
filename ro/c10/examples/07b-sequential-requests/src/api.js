// Fiecare operație API dă un cod clar erorilor sale; apelantul nu urmărește pași.
export function createApi({ baseUrl = "", fetchImpl = fetch } = {}) {
  async function get(path, errorCode, scenario) {
    try {
      const response = await fetchImpl(
        `${baseUrl}${path}?scenario=${encodeURIComponent(scenario)}`,
      );
      if (!response.ok) throw new Error("HTTP failure");
      const body = await response.json();
      if (!Object.hasOwn(body ?? {}, "data")) throw new Error("Missing data");
      return body.data;
    } catch {
      throw Object.assign(new Error(errorCode), { code: errorCode });
    }
  }
  return {
    participant: (scenario) =>
      get("/api/participants/p1", "participant_load_failed", scenario),
    registration: (participantId, scenario) =>
      get(
        `/api/participants/${encodeURIComponent(participantId)}/registration`,
        "registration_load_failed",
        scenario,
      ),
    session: (sessionId, scenario) =>
      get(
        `/api/sessions/${encodeURIComponent(sessionId)}`,
        "session_load_failed",
        scenario,
      ),
  };
}
