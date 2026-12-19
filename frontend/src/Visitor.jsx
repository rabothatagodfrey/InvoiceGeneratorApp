import React from "react";
import AuthScreen from "./components/Auth/AuthScreen";
import LandingPage from "./components/Landing/LandingPage";
import { useHash } from "./useHash";

// What people see before they sign in.
const Visitor = () => {
  switch (useHash()) {
    case "#sign-in":
      return <AuthScreen key="sign-in" />;
    case "#sign-up":
      return <AuthScreen key="sign-up" signUpAs="individual" />;
    case "#sign-up-company":
      return <AuthScreen key="sign-up-company" signUpAs="company" />;
    default:
      return <LandingPage />;
  }
};

export default Visitor;
