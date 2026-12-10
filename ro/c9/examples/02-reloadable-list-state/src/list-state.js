// URL-ul păstrează opțiunile listei; reîncărcarea reconstruiește afișarea.
// Citiți, validați, filtrați, sortați, apoi paginați. Filtrul și sortarea resetează pagina la 1.
export const notes = [
  { id: 1, title: "HTTP", archived: false },
  { id: 2, title: "CSS", archived: true },
  { id: 3, title: "React", archived: false },
  { id: 4, title: "SQL", archived: true },
  { id: 5, title: "Forms", archived: false },
  { id: 6, title: "Routing", archived: false },
];
export function readChoices(search) {
  const filter = ["all", "active", "archived"].includes(search.get("filter"))
    ? search.get("filter")
    : "all";
  const sort = ["title_asc", "title_desc"].includes(search.get("sort"))
    ? search.get("sort")
    : "title_asc";
  const value = search.get("page") ?? "1";
  const page =
    /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
      ? Number(value)
      : 1;
  return { filter, sort, page };
}
export function selectPage(choices) {
  const matching = notes.filter(
    (note) =>
      choices.filter === "all" ||
      note.archived === (choices.filter === "archived"),
  );
  matching.sort(
    (a, b) =>
      (a.title < b.title ? -1 : a.title > b.title ? 1 : a.id - b.id) *
      (choices.sort === "title_desc" ? -1 : 1),
  );
  const pages = Math.max(1, Math.ceil(matching.length / 2));
  const page = Math.min(choices.page, pages);
  return { rows: matching.slice((page - 1) * 2, page * 2), page, pages };
}
export function changeChoices(search, key, value) {
  const next = new URLSearchParams(search);
  next.set(key, value);
  if (key !== "page") next.set("page", "1");
  return next;
}
