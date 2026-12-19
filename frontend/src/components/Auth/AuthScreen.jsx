import React from "react";
import AuthLayout from "./AuthLayout";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";

// Signs in, or signs up when `signUpAs` names the account type to start with.
const AuthScreen = ({ signUpAs }) => (
  <AuthLayout title={signUpAs ? "Create your account" : "Welcome back"}>
    {signUpAs ? <SignUpForm initialType={signUpAs} /> : <SignInForm />}
    <p className="auth-switch">
      {signUpAs ? "Already have an account?" : "New here?"}{" "}
      <a href={signUpAs ? "#sign-in" : "#sign-up"}>
        {signUpAs ? "Sign in" : "Create an account"}
      </a>
    </p>
  </AuthLayout>
);

export default AuthScreen;
