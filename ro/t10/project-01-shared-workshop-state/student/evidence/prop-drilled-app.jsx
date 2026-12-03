import React, { useState } from "react";
import { sessions } from "../src/sessions.js";

export default function PropDrilledApp() {
  const [savedIds, setSavedIds] = useState([]);
  const toggle = (id) => setSavedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  return <main><h1>Atelier cu transmitere prin proprietăți</h1><p>Salvate: {savedIds.length}</p><section>{sessions.map((session) => <article key={session.id}><h2>{session.title}</h2><button type="button" onClick={() => toggle(session.id)}>{savedIds.includes(session.id) ? "Elimină" : "Salvează"} {session.title}</button></article>)}</section></main>;
}
