import React from "react";
import "@fontsource-variable/archivo/wdth.css";
import SampleInvoice from "./SampleInvoice";
import "./Landing.css";

const LandingPage = () => (
  <div className="landing">
    <div className="landing-top">
      <header className="landing-header">
        <span className="landing-brand">Invoice Generator</span>
        <a className="landing-signin" href="#sign-in">
          Sign in
        </a>
      </header>

      <div className="landing-hero">
        <div className="landing-pitch">
          <h1>Tax invoices with the VAT already worked out</h1>
          <p>
            Type in the work and the price. Invoice Generator adds it up in rand
            and gives you a PDF to send to your customer.
          </p>
          <a className="landing-cta" href="#sign-up">
            Create an account
          </a>
        </div>
        <SampleInvoice />
      </div>
    </div>

    <main className="landing-main">
      <section className="landing-accounts" aria-labelledby="accounts-title">
        <h2 id="accounts-title">Work alone or with a team</h2>
        <div>
          <h3>Individual vendor</h3>
          <p>
            No registered company needed. Sign up with your email address and
            start invoicing under your own name.
          </p>
          <a href="#sign-up">Sign up as an individual</a>
        </div>
        <div>
          <h3>Company</h3>
          <p>
            Sign up with your company name and registration number, then give each
            staff member their own username.
          </p>
          <a href="#sign-up-company">Sign up as a company</a>
        </div>
      </section>

      <section className="landing-status" aria-labelledby="status-title">
        <h2 id="status-title">Know who still owes you</h2>
        <p>
          Mark each invoice as you go. When a sent invoice passes its due date, it
          turns overdue by itself.
        </p>
        <ul aria-label="Invoice statuses">
          <li className="is-draft">Draft</li>
          <li className="is-sent">Sent</li>
          <li className="is-overdue">Overdue</li>
          <li className="is-paid">Paid</li>
        </ul>
      </section>
    </main>

    <footer className="landing-footer">Built by Godfrey</footer>
  </div>
);

export default LandingPage;
