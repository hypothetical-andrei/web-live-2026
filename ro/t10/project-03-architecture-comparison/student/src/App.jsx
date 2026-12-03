import React from "react";
import LiftedPreferences from "./candidates/LiftedPreferences.jsx";
import ContextPreferences from "./candidates/ContextPreferences.jsx";

export default function App() {
  return <div className="workbench"><h1>Implementează și compară preferințele de lectură</h1>
    <p>Încearcă ambele panouri. Fiecare are preferințe independente și o notă privată.</p>
    <LiftedPreferences /><ContextPreferences />
  </div>;
}
