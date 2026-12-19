import React from "react";
import { DEFAULT_VAT_RATE } from "../utils/calculations";
import Field from "./Auth/Field";

// VAT and discount. The sums themselves show on the invoice beside the form.
function InvoiceSummary({ vatRate, setVatRate, discount, setDiscount }) {
  return (
    <section className="editor-card">
      <h2>VAT and discount</h2>
      <div className="editor-grid">
        <Field
          id="vatRate"
          label="VAT (%)"
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          step="0.5"
          required={false}
          hint={`The standard South African rate is ${DEFAULT_VAT_RATE}%`}
          value={vatRate}
          onChange={(event) => setVatRate(Number(event.target.value))}
        />
        <Field
          id="discount"
          label="Discount (R)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          required={false}
          placeholder="0.00"
          value={discount || ""}
          onChange={(event) => setDiscount(Number(event.target.value))}
        />
      </div>
    </section>
  );
}

export default InvoiceSummary;
