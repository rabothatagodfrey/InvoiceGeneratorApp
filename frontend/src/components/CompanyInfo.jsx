import React from "react";
import Field from "./Auth/Field";

// Who the invoice is from, and who it is for.
function CompanyInfo({ companyData, setCompanyData }) {
  const fieldProps = (name) => ({
    id: name,
    name,
    required: false,
    value: companyData[name],
    onChange: (event) =>
      setCompanyData((prev) => ({ ...prev, [name]: event.target.value })),
  });

  return (
    <>
      <section className="editor-card">
        <h2>From</h2>
        <div className="editor-grid">
          <Field
            label="Company name"
            placeholder="Your business"
            {...fieldProps("companyName")}
          />
          <Field
            label="Email"
            type="email"
            placeholder="you@business.co.za"
            {...fieldProps("companyEmail")}
          />
          <Field
            label="Phone"
            type="tel"
            placeholder="011 234 5678"
            {...fieldProps("companyPhone")}
          />
          <Field
            label="Address"
            placeholder="12 Main Road, Johannesburg"
            {...fieldProps("companyAddress")}
          />
        </div>
      </section>

      <section className="editor-card">
        <h2>Bill to</h2>
        <div className="editor-grid">
          <Field
            label="Customer name"
            placeholder="Who is paying?"
            {...fieldProps("customerName")}
          />
          <Field
            label="Customer email"
            type="email"
            placeholder="customer@email.co.za"
            {...fieldProps("customerEmail")}
          />
        </div>
      </section>
    </>
  );
}

export default CompanyInfo;
