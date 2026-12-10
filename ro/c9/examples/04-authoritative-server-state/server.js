import express from "express";
const app = express();
app.use(express.json());
let note = { id: 1, title: "Stored title" };
app.get("/api/notes/1", (_q, r) => r.json({ data: note }));
app.patch("/api/notes/1", (q, r) => {
  const title = q.body.title?.trim();
  if (!title) return r.status(400).json({ error: { code: "invalid_title" } });
  note = { ...note, title: title.toUpperCase() };
  r.json({ data: note });
});
app.listen(3001, () => console.log("API listening on http://localhost:3001"));
