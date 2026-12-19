import React from "react";
import {
  Bakkie,
  Calculator,
  Comb,
  Confetti,
  InvoiceSheet,
  Pencil,
  Potjie,
  RandCoin,
} from "../Illustrations/characters";
import SampleInvoice from "./SampleInvoice";
import StatusDemo from "./StatusDemo";
import "./Landing.css";

const LeftScene = () => (
  <svg className="scene is-left" viewBox="0 0 360 500" aria-hidden="true">
    <Confetti
      pieces={[
        [40, 70, "#ff7597", "dot"],
        [190, 60, "#17b59a", "wave"],
        [320, 250, "#b7a3ff", "dot"],
        [20, 400, "#17b59a", "dot"],
        [170, 470, "#ff7597", "wave"],
      ]}
    />
    <InvoiceSheet x={42} y={130} tilt={-9} motion="is-floating" />
    <RandCoin x={248} y={92} scale={0.85} tilt={10} motion="is-floating-late" />
    <Calculator
      x={222}
      y={320}
      scale={0.85}
      tilt={9}
      motion="is-floating-late"
    />
    <Pencil x={110} y={372} scale={0.75} tilt={38} />
  </svg>
);

const RightScene = () => (
  <svg className="scene is-right" viewBox="0 0 360 500" aria-hidden="true">
    <Confetti
      pieces={[
        [70, 90, "#3f74ff", "dot"],
        [130, 50, "#ffc043", "wave"],
        [336, 170, "#17b59a", "dot"],
        [60, 400, "#ff7597", "dot"],
        [290, 480, "#3f74ff", "wave"],
      ]}
    />
    <Comb x={228} y={36} scale={0.9} tilt={14} motion="is-floating" />
    <Bakkie x={34} y={172} tilt={-4} motion="is-floating-late" />
    <Potjie x={160} y={358} scale={0.8} tilt={5} motion="is-floating" />
    <RandCoin x={76} y={418} scale={0.5} tilt={-12} motion="is-floating-late" />
  </svg>
);

const LandingPage = () => (
  <div className="landing">
    <header className="landing-header">
      <span className="landing-brand">Invoice Generator</span>
      <a className="pill" href="#sign-in">
        Sign in
      </a>
    </header>

    <main>
      <section className="landing-hero">
        <LeftScene />
        <div className="landing-pitch">
          <h1>Your invoices, sorted.</h1>
          <p>
            Type in the job and the price. The VAT and total are worked out for
            you, and you get a PDF to send to your customer.
          </p>
          <div className="landing-actions">
            <a className="pill is-main" href="#sign-up">
              Create an account
            </a>
            <a className="pill" href="#sign-in">
              Sign in
            </a>
          </div>
        </div>
        <RightScene />
      </section>

      <section className="landing-section">
        <h2>Go on, try one.</h2>
        <p className="landing-lead">
          Pick a business, change the numbers and mark it as paid.
        </p>
        <div className="landing-stage">
          <SampleInvoice />
        </div>
      </section>

      <section className="landing-section">
        <h2>Less admin after work.</h2>
        <div className="landing-tiles">
          <div className="tile is-yellow">
            <div className="tile-demo">
              <StatusDemo />
            </div>
            <h3>Know who still owes you</h3>
            <p>
              Mark invoices as sent or paid. Late ones turn overdue by
              themselves.
            </p>
          </div>
          <div className="tile is-teal">
            <div className="tile-demo">
              <div className="demo-file">
                <span>PDF</span>
                <p>
                  Invoice for wedding lunch
                  <small>Ready to send</small>
                </p>
              </div>
            </div>
            <h3>A PDF in one tap</h3>
            <p>Download a neat tax invoice and send it any way you like.</p>
          </div>
          <div className="tile is-pink">
            <div className="tile-demo">
              <ul className="demo-list">
                <li>sam@yourcompany</li>
                <li>lerato@yourcompany</li>
                <li>pieter@yourcompany</li>
              </ul>
            </div>
            <h3>Bring your team</h3>
            <p>Companies give each staff member their own username.</p>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <h2>Who is it for?</h2>
        <div className="landing-accounts">
          <div className="account is-blue">
            <svg viewBox="0 0 220 150" aria-hidden="true">
              <Comb x={8} y={30} scale={0.8} tilt={-10} />
              <Potjie x={92} y={12} scale={0.85} />
            </svg>
            <h3>Just me</h3>
            <p>
              No registered company needed. All it takes is an email address and
              a password.
            </p>
            <a className="pill is-main" href="#sign-up">
              Sign up as an individual
            </a>
          </div>
          <div className="account is-pink">
            <svg viewBox="0 0 290 170" aria-hidden="true">
              <Bakkie />
            </svg>
            <h3>My company</h3>
            <p>
              Sign up with your company name and registration number, then add
              your staff.
            </p>
            <a className="pill is-main" href="#sign-up-company">
              Sign up as a company
            </a>
          </div>
        </div>
      </section>
    </main>

    <footer className="landing-footer">
      Built by Godfrey for South African businesses
    </footer>
  </div>
);

export default LandingPage;
