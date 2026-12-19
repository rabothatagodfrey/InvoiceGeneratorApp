import React, { useEffect, useRef, useState } from "react";
import { clearHash } from "../../useHash";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";

// Matches the closing transition in Auth.css.
const CLOSING_MS = 300;

const SCREENS = {
  "#sign-in": <SignInForm />,
  "#sign-up": <SignUpForm key="individual" initialType="individual" />,
  "#sign-up-company": <SignUpForm key="company" initialType="company" />,
};

export const isAuthHash = (hash) => hash in SCREENS;

// Sign in and sign up, opened over the landing page by the address.
const AuthDialog = ({ hash }) => {
  const dialog = useRef(null);
  const isOpen = isAuthHash(hash);
  // The form stays in place while the dialog closes, then goes, so nothing
  // typed is kept.
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setShown(hash);
      if (!dialog.current.open) dialog.current.showModal();
      return undefined;
    }
    dialog.current.close();
    const timer = setTimeout(() => setShown(null), CLOSING_MS);
    return () => clearTimeout(timer);
  }, [hash, isOpen]);

  // Start each form at its first choice or box, with its top in view.
  useEffect(() => {
    if (!shown) return;
    dialog.current
      .querySelector("input:checked, input:not([type=radio])")
      .focus({ preventScroll: true });
    dialog.current.scrollTop = 0;
  }, [shown]);

  return (
    <dialog
      ref={dialog}
      className="auth-dialog"
      aria-labelledby="auth-title"
      // The Escape key closes a dialog by itself, so the address must follow.
      onClose={() => isOpen && clearHash()}
      onMouseDown={(event) =>
        event.target === dialog.current && dialog.current.close()
      }
    >
      {SCREENS[shown]}
      <button
        type="button"
        className="auth-close"
        aria-label="Close"
        onClick={() => dialog.current.close()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </dialog>
  );
};

export default AuthDialog;
