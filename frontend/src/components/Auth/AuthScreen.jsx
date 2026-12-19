import React, { useState } from "react";
import AuthLayout from "./AuthLayout";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";

const CLOTHS = { individual: "red", company: "brown" };

// Signs in, or signs up when `signUpAs` names the account type to start with.
const AuthScreen = ({ signUpAs }) => {
  const [accountType, setAccountType] = useState(signUpAs);

  return (
    <AuthLayout
      title={signUpAs ? "Create your account" : "Sign in"}
      cloth={CLOTHS[accountType]}
    >
      {signUpAs ? (
        <SignUpForm accountType={accountType} onChangeType={setAccountType} />
      ) : (
        <SignInForm />
      )}
      <p className="auth-switch">
        {signUpAs ? "Already have an account?" : "New here?"}{" "}
        <a href={signUpAs ? "#sign-in" : "#sign-up"}>
          {signUpAs ? "Sign in" : "Create an account"}
        </a>
      </p>
    </AuthLayout>
  );
};

export default AuthScreen;
