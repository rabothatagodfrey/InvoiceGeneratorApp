import React from "react";
import "./Auth.css";

// A form beside a panel of printed cloth: "indigo", "red" or "brown".
const AuthLayout = ({ title, cloth = "indigo", children }) => (
  <div className="auth-page">
    <div className={`auth-cloth cloth-${cloth}`} />
    <main className="auth-card">
      <a className="auth-brand" href="#home">
        Invoice Generator
      </a>
      <h1>{title}</h1>
      {children}
    </main>
  </div>
);

export default AuthLayout;
