import React, { useState } from "react";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import "./Auth.css";

const AuthScreen = () => {
  const [isSigningUp, setIsSigningUp] = useState(false);

  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="auth-brand">📄 Invoice Generator</p>
        <h1>{isSigningUp ? "Create your account" : "Sign in"}</h1>
        {isSigningUp ? <SignUpForm /> : <SignInForm />}
        <p className="auth-switch">
          {isSigningUp ? "Already have an account?" : "New here?"}{" "}
          <button type="button" onClick={() => setIsSigningUp(!isSigningUp)}>
            {isSigningUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      </div>
    </main>
  );
};

export default AuthScreen;
