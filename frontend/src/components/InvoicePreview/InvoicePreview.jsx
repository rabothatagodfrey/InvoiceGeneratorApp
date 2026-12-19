import React from "react";
import {
  calculateTotal,
  calculateVAT,
  DEFAULT_VAT_RATE,
  formatCurrency,
} from "../../utils/calculations";
import "./InvoicePreview.css";

const SUBTOTAL = 4200;
const VAT = calculateVAT(SUBTOTAL, DEFAULT_VAT_RATE);

// A small picture of an invoice. `from` and `detail` put a sender on it.
const InvoicePreview = ({ from, detail }) => (
  <div className="preview" aria-hidden="true">
    <div className="preview-sheet">
      <strong>Tax invoice</strong>
      {from && (
        <div className="preview-from">
          <b>{from}</b>
          {detail && <small>{detail}</small>}
        </div>
      )}
      <p>
        <span>Subtotal</span>
        <span>{formatCurrency(SUBTOTAL)}</span>
      </p>
      <p>
        <span>VAT at {DEFAULT_VAT_RATE}%</span>
        <span>{formatCurrency(VAT)}</span>
      </p>
      <p className="preview-total">
        <span>Total</span>
        <span>{formatCurrency(calculateTotal(SUBTOTAL, VAT))}</span>
      </p>
    </div>
    <span className="preview-badge">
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
);

export default InvoicePreview;
