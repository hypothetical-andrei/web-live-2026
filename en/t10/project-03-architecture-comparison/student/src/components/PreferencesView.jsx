import React, { useState } from "react";

export function PreferenceControls({ preferences, toggleLayout, setFontSize, reset }) {
  return <div className="controls">
    <button type="button" onClick={toggleLayout}>Use {preferences.compact ? "comfortable" : "compact"} layout</button>
    <label>Text size <select aria-label="Text size" value={preferences.fontSize} onChange={(event) => setFontSize(Number(event.target.value))}>
      {[16, 20, 24].map((size) => <option key={size} value={size}>{size}px</option>)}
    </select></label>
    <button type="button" onClick={reset}>Reset preferences</button>
  </div>;
}

export function ReadingContent({ preferences }) {
  const [note, setNote] = useState("");
  return <article data-layout={preferences.compact ? "compact" : "comfortable"} style={{ fontSize: `${preferences.fontSize}px` }}>
    <p>A shared preference can affect several components. Your reading note belongs only to this component.</p>
    <label>Reading note <textarea aria-label="Reading note" value={note} onChange={(event) => setNote(event.target.value)} /></label>
  </article>;
}

export function PreferenceSummary({ preferences }) {
  return <p role="status">Layout: {preferences.compact ? "compact" : "comfortable"}; text: {preferences.fontSize}px</p>;
}
