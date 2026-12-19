import React from "react";
import "./Loader.css";

// Covers the screen with an invoice filling itself in. `isDone` fades it away.
// `isPatient` waits a moment first, so a quick load shows no flash of it.
const Loader = ({ label, isDone = false, isPatient = false }) => (
  <div
    className={`loader ${isPatient ? "is-patient" : ""} ${isDone ? "is-done" : ""}`}
    role="status"
  >
    <svg viewBox="0 0 150 180" aria-hidden="true">
      <rect width="150" height="180" rx="18" fill="white" />
      <rect x="20" y="22" width="58" height="12" rx="6" fill="#1b2333" />
      <rect
        className="loader-line"
        x="20"
        y="56"
        width="110"
        height="8"
        rx="4"
      />
      <rect
        className="loader-line"
        x="20"
        y="78"
        width="92"
        height="8"
        rx="4"
      />
      <rect
        className="loader-line"
        x="20"
        y="100"
        width="104"
        height="8"
        rx="4"
      />
      <rect
        className="loader-line is-total"
        x="20"
        y="130"
        width="110"
        height="28"
        rx="9"
      />
    </svg>
    <p>{isDone ? "" : label}</p>
  </div>
);

export default Loader;
