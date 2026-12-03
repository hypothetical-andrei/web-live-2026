import React from "react";
import LiftedPreferences from "./candidates/LiftedPreferences.jsx";
import ContextPreferences from "./candidates/ContextPreferences.jsx";

export default function App() {
  return <div className="workbench"><h1>Implement and compare reading preferences</h1>
    <p>Try both panels. Each has independent preferences and a private reading note.</p>
    <LiftedPreferences /><ContextPreferences />
  </div>;
}
