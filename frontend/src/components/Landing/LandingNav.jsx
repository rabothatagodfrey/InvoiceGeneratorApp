import React, { useEffect, useState } from "react";
import Brand from "../Brand/Brand";

const SECTIONS = [
  { id: "try-it", label: "Try it" },
  { id: "features", label: "Features" },
  { id: "who-its-for", label: "Who it's for" },
  { id: "about", label: "About" },
];

// The section being read is the last one to pass a line 40% down the window.
// The end of the page always counts as the last section, because a short one
// may never reach that line.
const findCurrent = () => {
  const { scrollHeight } = document.documentElement;
  if (
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= scrollHeight - 2
  )
    return SECTIONS[SECTIONS.length - 1].id;
  return SECTIONS.reduce((current, { id }) => {
    const { top } = document.getElementById(id).getBoundingClientRect();
    return top <= window.innerHeight * 0.4 ? id : current;
  }, null);
};

// Stays at the top of the page and marks the section being read.
const LandingNav = () => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const update = () => setCurrent(findCurrent());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header className="landing-header">
      <div className="landing-bar">
        <a className="landing-brand" href="#home">
          <Brand />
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
