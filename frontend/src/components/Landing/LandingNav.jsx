import React, { useEffect, useState } from "react";

const SECTIONS = [
  { id: "try-it", label: "Try it" },
  { id: "features", label: "Features" },
  { id: "who-its-for", label: "Who it's for" },
];

// Stays at the top of the page and marks the section being read.
const LandingNav = () => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    // The section that crosses a line 40% down the window is the current one.
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          setCurrent((prev) => {
            if (isIntersecting) return target.id;
            return prev === target.id ? null : prev;
          }),
        ),
      { rootMargin: "-40% 0px -60% 0px" },
    );
    SECTIONS.forEach(({ id }) => observer.observe(document.getElementById(id)));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="landing-header">
      <div className="landing-bar">
        <a className="landing-brand" href="#home">
          Invoice Generator
        </a>
        <nav aria-label="Sections on this page">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="pill landing-signin" href="#sign-in">
          Sign in
        </a>
      </div>
    </header>
  );
};

export default LandingNav;
