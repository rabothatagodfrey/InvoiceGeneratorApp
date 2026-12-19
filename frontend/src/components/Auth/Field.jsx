import React, { useState } from "react";

const Field = ({ label, hint, error, id, type, ...inputProps }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";
  const note = error || hint;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input">
        <input
          id={id}
          type={isPassword && isRevealed ? "text" : type}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={`${isRevealed ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setIsRevealed(!isRevealed)}
          >
            {isRevealed ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={error ? "auth-error" : "auth-hint"}>
          {note}
        </p>
      )}
    </div>
  );
};

export default Field;
