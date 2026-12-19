import { useEffect, useState } from "react";

// The part of the address after #. Links and the browser's Back button change
// it, so the pages before sign-in need no routing package.
export const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const update = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return hash;
};
