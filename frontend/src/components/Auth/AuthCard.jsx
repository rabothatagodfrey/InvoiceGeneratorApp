import React from "react";
import InvoicePreview from "../InvoicePreview/InvoicePreview";
import "./Auth.css";

// A form beside a picture of an invoice. `from` and `detail` appear on it.
const AuthCard = ({ title, from, detail, children }) => (
  <div className="auth-card">
    <div className="auth-side" aria-hidden="true">
      <p>
        <span>You do the work.</span> <span>We do the paperwork.</span>
      </p>
      <InvoicePreview from={from} detail={detail} />
    </div>
    <div className="auth-main">
      <h1 id="auth-title">{title}</h1>
      {children}
    </div>
  </div>
);

export default AuthCard;
