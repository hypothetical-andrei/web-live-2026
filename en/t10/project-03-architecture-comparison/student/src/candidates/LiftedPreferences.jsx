import React from "react";
import { useLiftedPreferences } from "../state/useLiftedPreferences.js";
import { PreferenceControls, ReadingContent, PreferenceSummary } from "../components/PreferencesView.jsx";

function Reader({ preferences }) {
  return <main><ReadingContent preferences={preferences} /><footer><PreferenceSummary preferences={preferences} /></footer></main>;
}

export default function LiftedPreferences() {
  const model = useLiftedPreferences();
  return <section aria-label="Lifted state candidate">
    <h2>Lifted state</h2>
    <header><PreferenceControls {...model} /></header>
    <Reader preferences={model.preferences} />
  </section>;
}
