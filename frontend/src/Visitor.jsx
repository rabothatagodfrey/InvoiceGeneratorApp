import React, { useEffect } from "react";
import AuthScreen from "./components/Auth/AuthScreen";
import LandingPage from "./components/Landing/LandingPage";
import { useHash } from "./useHash";

// What people see before they sign in.
const Visitor = () => {
  const hash = useHash();

  // Go to the section the address names, or to the top of a new page.
  useEffect(() => {
    const section = document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  switch (hash) {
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
