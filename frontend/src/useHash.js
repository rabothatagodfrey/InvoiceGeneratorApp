import { useEffect, useState } from "react";

// The part of the address after #. Links and the browser's Back button change
// it, so the pages before sign-in need no routing package.
export const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return hash;
};

// Removes it without moving the page, which setting it to "" would do.
export const clearHash = () => {
  window.history.replaceState(null, "", window.location.pathname);
  window.dispatchEvent(new Event("hashchange"));
};
