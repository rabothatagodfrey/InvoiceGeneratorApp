import React from "react";
import InvoicePreview from "../InvoicePreview/InvoicePreview";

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

      <InvoicePreview />
    </div>
  </section>
);

export default About;
