import React from "react";
import About from "./About";
import LandingNav from "./LandingNav";
import SampleInvoice from "./SampleInvoice";
import StatusDemo from "./StatusDemo";
import heroImage from "./hero.webp";
import "./Landing.css";

const LandingPage = () => (
  <div className="landing" id="home">
    <LandingNav />

    <main>
      <section className="landing-hero">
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
            <a className="pill" href="#try-it">
              Try a sample
            </a>
          </div>
        </div>
        <img
          className="hero-image"
          src={heroImage}
          width="1792"
          height="1344"
          alt="A finished quotation with its total worked out, next to a calculator, a pen and sales charts"
        />
      </section>

      <section className="landing-section" id="try-it">
        <h2>Go on, try one.</h2>
        <p className="landing-lead">
          Pick a business, change the numbers and mark it as paid.
        </p>
        <div className="landing-stage">
          <SampleInvoice />
        </div>
      </section>

      <section className="landing-section" id="features">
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

      <section className="landing-section" id="who-its-for">
        <h2>Who is it for?</h2>
        <div className="landing-accounts">
          <div className="account is-blue">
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

      <About />
    </main>

    <footer className="landing-footer">
      © {new Date().getFullYear()} Lito For Business
    </footer>
  </div>
);

export default LandingPage;
