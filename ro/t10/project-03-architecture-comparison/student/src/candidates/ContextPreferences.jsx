import React from "react";
import { PreferencesProvider, usePreferences } from "../state/preferences-context.jsx";
import { PreferenceControls, ReadingContent, PreferenceSummary } from "../components/PreferencesView.jsx";

function Toolbar() {
  const model = usePreferences();
  return <header><PreferenceControls {...model} /></header>;
}
function Summary() {
  const { preferences } = usePreferences();
  return <PreferenceSummary preferences={preferences} />;
}
function Content() {
  const { preferences } = usePreferences();
  return <ReadingContent preferences={preferences} />;
}
function Reader() {
  return <main><Content /><footer><Summary /></footer></main>;
}

export default function ContextPreferences() {
  return <PreferencesProvider><section aria-label="Varianta Context cu reducer">
    <h2>Context + reducer</h2><Toolbar /><Reader />
  </section></PreferencesProvider>;
}
