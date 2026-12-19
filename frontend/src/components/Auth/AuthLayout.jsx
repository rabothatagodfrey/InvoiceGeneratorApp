import React from "react";
import { InvoiceSheet } from "../Illustrations/characters";
import "./Auth.css";

const AuthLayout = ({ title, children }) => (
  <main className="auth-page">
    <a className="auth-brand" href="#home">
      Invoice Generator
    </a>
    <div className="auth-card">
      {/* Shuts its eyes while a password is being typed: see Auth.css. */}
      <svg className="auth-buddy" viewBox="0 0 180 125" aria-hidden="true">
        <InvoiceSheet />
      </svg>
      <h1>{title}</h1>
      {children}
    </div>
  </main>
);

export default AuthLayout;
