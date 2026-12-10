// Refolosiți setul mic de date și selectarea paginii din exemplul 02.
export const notes = [
  { id: 1, title: "HTTP", archived: false },
  { id: 2, title: "CSS", archived: true },
  { id: 3, title: "React", archived: false },
  { id: 4, title: "SQL", archived: true },
  { id: 5, title: "Forms", archived: false },
  { id: 6, title: "Routing", archived: false },
];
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
