import React, { useState } from "react";

export function PreferenceControls({ preferences, toggleLayout, setFontSize, reset }) {
  return <div className="controls">
    <button type="button" onClick={toggleLayout}>Folosește aspect {preferences.compact ? "aerisit" : "compact"}</button>
    <label>Dimensiunea textului <select aria-label="Dimensiunea textului" value={preferences.fontSize} onChange={(event) => setFontSize(Number(event.target.value))}>
      {[16, 20, 24].map((size) => <option key={size} value={size}>{size}px</option>)}
    </select></label>
    <button type="button" onClick={reset}>Resetează preferințele</button>
  </div>;
}

export function ReadingContent({ preferences }) {
  const [note, setNote] = useState("");
  return <article data-layout={preferences.compact ? "compact" : "comfortable"} style={{ fontSize: `${preferences.fontSize}px` }}>
    <p>O preferință partajată poate afecta mai multe componente. Nota de lectură aparține numai acestei componente.</p>
    <label>Notă de lectură <textarea aria-label="Notă de lectură" value={note} onChange={(event) => setNote(event.target.value)} /></label>
  </article>;
}

export function PreferenceSummary({ preferences }) {
  return <p role="status">Aspect: {preferences.compact ? "compact" : "aerisit"}; text: {preferences.fontSize}px</p>;
}
