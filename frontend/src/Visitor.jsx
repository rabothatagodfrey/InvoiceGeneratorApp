import React, { useEffect, useRef } from "react";
import AuthDialog, { isAuthHash } from "./components/Auth/AuthDialog";
import LandingPage from "./components/Landing/LandingPage";
import { useHash } from "./useHash";

// What people see before they sign in: the landing page, with sign in and sign
// up opening over it.
const Visitor = () => {
  const hash = useHash();
  const previousHash = useRef("");

  // Go to the section the address names. The page stays where it is when the
  // dialog opens or closes.
  useEffect(() => {
    const cameFromDialog = isAuthHash(previousHash.current);
    previousHash.current = hash;
    if (isAuthHash(hash) || cameFromDialog) return;
    const section = document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  return (
    <>
      <LandingPage />
      <AuthDialog hash={hash} />
    </>
  );
};

export default Visitor;
