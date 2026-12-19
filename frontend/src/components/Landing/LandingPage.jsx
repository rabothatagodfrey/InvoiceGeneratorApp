import React from "react";
import SampleInvoice from "./SampleInvoice";
import "./Landing.css";

const LandingPage = () => (
  <div className="landing">
    <div className="landing-hero">
      <div className="landing-pitch">
        <header className="landing-header">
          <span className="landing-brand">Invoice Generator</span>
          <a className="landing-signin" href="#sign-in">
            Sign in
          </a>
        </header>
        <div className="landing-words">
          <h1>Proper invoices for Mzansi businesses</h1>
          <p>
            Type in the job and the price. The VAT and the total are worked out
            for you, and you get a PDF to send to your customer.
          </p>
          <a className="landing-cta" href="#sign-up">
            Create an account
          </a>
        </div>
      </div>
      <div className="landing-try cloth-indigo">
        <SampleInvoice />
      </div>
    </div>

    <main>
      <h2 className="landing-question">Who is sending the invoice?</h2>
      <div className="landing-accounts">
        <section className="landing-account is-individual">
          <div className="landing-strip cloth-red" />
          <h3>Just me</h3>
          <p>
            You don't need a registered company. Sign up with your email address
            and invoice under your own name.
          </p>
          <a href="#sign-up">Sign up as an individual</a>
        </section>
        <section className="landing-account is-company">
          <div className="landing-strip cloth-brown" />
          <h3>My company</h3>
          <p>
            Sign up with your company name and registration number, then give
            each staff member their own username.
          </p>
          <a href="#sign-up-company">Sign up as a company</a>
        </section>
      </div>

      <section className="landing-status">
        <h2>Know who still owes you</h2>
        <p>
          Mark each invoice as you go. When a sent invoice passes its due date,
          it turns overdue by itself.
        </p>
        <ul aria-label="Invoice statuses">
          <li>Draft</li>
          <li className="is-sent">Sent</li>
          <li className="is-overdue">Overdue</li>
          <li className="is-paid">Paid</li>
        </ul>
      </section>
    </main>

    <footer>
      <div className="landing-strip cloth-indigo" />
      <p>Built by Godfrey for South African businesses</p>
    </footer>
  </div>
);

export default LandingPage;
