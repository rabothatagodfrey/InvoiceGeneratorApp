import React from "react";
import {
  calculateTotal,
  calculateVAT,
  DEFAULT_VAT_RATE,
  formatCurrency,
} from "../../utils/calculations";

const SUBTOTAL = 4200;
const VAT = calculateVAT(SUBTOTAL, DEFAULT_VAT_RATE);

const About = () => (
  <section className="landing-section" id="about">
    <div className="about">
      <div className="about-story">
        <h2>
          <span>You do the work.</span> <span>We do the paperwork.</span>
        </h2>
        <p>
          Invoice Generator is for people who are good at their trade and would
          rather not spend the evening on admin. You fill in the job, and it
          gives you an invoice that looks professional and adds up.
        </p>
        <p>
          It's built by Godfrey for South African businesses, from one person
          with a toolbox to a company with a full team.
        </p>
        <a className="pill" href="#sign-up">
          Create an account
        </a>
      </div>

      <div className="about-picture" aria-hidden="true">
        <div className="about-sheet">
          <strong>Tax invoice</strong>
          <p>
            <span>Subtotal</span>
            <span>{formatCurrency(SUBTOTAL)}</span>
          </p>
          <p>
            <span>VAT at {DEFAULT_VAT_RATE}%</span>
            <span>{formatCurrency(VAT)}</span>
          </p>
          <p className="about-total">
            <span>Total</span>
            <span>{formatCurrency(calculateTotal(SUBTOTAL, VAT))}</span>
          </p>
        </div>
        <span className="about-badge">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="12" fill="#0f9f6e" />
            <path
              d="M7 12.5l3.4 3.4L17 9"
              fill="none"
              stroke="white"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Ready to send
        </span>
      </div>
    </div>
  </section>
);

export default About;
