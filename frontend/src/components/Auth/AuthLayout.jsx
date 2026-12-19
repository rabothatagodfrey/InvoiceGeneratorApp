import React from "react";
import AuthCard from "./AuthCard";

// A whole page holding one card, for when there is no landing page behind it.
const AuthLayout = ({ title, children }) => (
  <main className="auth-page">
    <AuthCard title={title}>{children}</AuthCard>
  </main>
);

export default AuthLayout;
