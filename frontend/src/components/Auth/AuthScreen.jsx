import React from "react";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import "./Auth.css";

// Signs in, or signs up when `signUpAs` names the account type to start with.
const AuthScreen = ({ signUpAs }) => (
  <main className="auth-page">
    <div className="auth-card">
      <a className="auth-brand" href="#home">
        📄 Invoice Generator
      </a>
      <h1>{signUpAs ? "Create your account" : "Sign in"}</h1>
      {signUpAs ? <SignUpForm initialType={signUpAs} /> : <SignInForm />}
      <p className="auth-switch">
        {signUpAs ? "Already have an account?" : "New here?"}{" "}
        <a href={signUpAs ? "#sign-in" : "#sign-up"}>
          {signUpAs ? "Sign in" : "Create an account"}
        </a>
      </p>
    </div>
  </main>
);

export default AuthScreen;
