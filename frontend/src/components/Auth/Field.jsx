import React from "react";

const Field = ({ label, hint, error, id, ...inputProps }) => {
  const note = error || hint;
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        {...inputProps}
      />
      {note && (
        <p id={`${id}-note`} className={error ? "auth-error" : "auth-hint"}>
          {note}
        </p>
      )}
    </div>
  );
};

export default Field;
