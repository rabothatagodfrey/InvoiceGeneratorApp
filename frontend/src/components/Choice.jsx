import React from "react";

// A few options side by side, of which one is always chosen.
const Choice = ({ label, options, value, onChange }) => (
  <div className="choice" role="group" aria-label={label}>
    {Object.entries(options).map(([key, text]) => (
      <button
        key={key}
        type="button"
        aria-pressed={value === key}
        onClick={() => onChange(key)}
      >
        {text}
      </button>
    ))}
  </div>
);

export default Choice;
