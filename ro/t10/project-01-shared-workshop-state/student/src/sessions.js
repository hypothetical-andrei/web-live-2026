export const sessions = Object.freeze([
  Object.freeze({ id: "s1", title: "Proprietatea rutelor", track: "frontend", description: "URL-uri și identitatea interfeței" }),
  Object.freeze({ id: "s2", title: "Limitele tranzacțiilor", track: "backend", description: "Operații atomice de persistență" }),
  Object.freeze({ id: "s3", title: "Cronologiile efectelor", track: "frontend", description: "Curățare și rezultate învechite" })
]);

export function visibleSessions(items, track, search) {
  const needle = search.trim().toLowerCase();
  return items.filter((session) => (track === "all" || session.track === track)
    && session.title.toLowerCase().includes(needle));
}
