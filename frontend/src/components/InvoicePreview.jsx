import React, { useState } from "react";
import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  formatCurrency,
} from "../utils/calculations";
import { downloadInvoicePdf } from "../utils/invoicePdf";
import { useToast } from "../context/ToastContext";
import Icon from "./Icon";
import "./InvoicePreview.css";

// The invoice as the customer will see it, filling in as the form is typed.
function InvoicePreview({
  companyData,
  items,
  vatRate,
  discount,
  invoiceNumber,
  invoiceDate,
}) {
  const toast = useToast();
  const [isMakingPdf, setIsMakingPdf] = useState(false);

  const subtotal = calculateSubtotal(items);
  const vatAmount = calculateVAT(subtotal, vatRate);
  const total = calculateTotal(subtotal, vatAmount, discount);

  const missing = [
    !companyData.companyName && "your company name",
    !companyData.customerName && "a customer name",
    items.length === 0 && "an item",
  ].filter(Boolean);
  const isReady = missing.length === 0;

  const handleDownloadPdf = async () => {
    setIsMakingPdf(true);
    try {
      await downloadInvoicePdf({
        companyData,
        items,
        vatRate,
        discount,
        subtotal,
        vatAmount,
        total,
        invoiceNumber,
        invoiceDate,
      });
      toast.success(`${invoiceNumber}.pdf downloaded`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Could not make the PDF. Please try again.");
    } finally {
      setIsMakingPdf(false);
    }
  };

  const handleDownloadJson = () => {
    const data = {
      invoiceNumber,
      invoiceDate,
      currency: "ZAR",
      company: companyData,
      items,
      vatRate,
      discount,
      subtotal,
      vatAmount,
      total,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoiceNumber}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${invoiceNumber}.json downloaded`);
  };

  const contact = [
    companyData.companyAddress,
    companyData.companyEmail,
    companyData.companyPhone,
  ].filter(Boolean);

  return (
    <section className="preview-panel" aria-label="Invoice preview">
      <div className="preview-actions">
        <button
          type="button"
          className="pill is-white"
          onClick={handleDownloadPdf}
          disabled={!isReady || isMakingPdf}
        >
          <Icon name="download" />
          {isMakingPdf ? "Making PDF…" : "Download PDF"}
        </button>
        <button
          type="button"
          className="pill is-clear"
          onClick={() => window.print()}
          disabled={!isReady}
        >
          <Icon name="print" /> Print
        </button>
        <button
          type="button"
          className="pill is-clear"
          onClick={handleDownloadJson}
          disabled={!isReady}
        >
          JSON
        </button>
      </div>
      {!isReady && (
        <p className="preview-missing">
          Add {missing.join(", ").replace(/, ([^,]*)$/, " and $1")} to download
          or print.
        </p>
      )}

      <div className="paper">
        <header>
          <div>
            <h2 className={companyData.companyName ? "" : "is-empty"}>
              {companyData.companyName || "Your company"}
            </h2>
            {contact.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="paper-number">
            <strong>Tax invoice</strong>
            <p>{invoiceNumber}</p>
            <p>{invoiceDate}</p>
          </div>
        </header>

        <div className="paper-customer">
          <small>Bill to</small>
          <strong className={companyData.customerName ? "" : "is-empty"}>
            {companyData.customerName || "Your customer"}
          </strong>
          {companyData.customerEmail && <p>{companyData.customerEmail}</p>}
        </div>

        <ul className="paper-items">
          {items.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.name}</strong>
                {item.description && <p>{item.description}</p>}
                <p>
                  {item.quantity} × {formatCurrency(item.price)}
                </p>
              </div>
              <span>{formatCurrency(item.quantity * item.price)}</span>
            </li>
          ))}
          {items.length === 0 && (
            <li className="is-empty">Your items will show here</li>
          )}
        </ul>

        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatCurrency(subtotal)}</dd>
          </div>
          <div>
            <dt>VAT at {vatRate}%</dt>
            <dd>{formatCurrency(vatAmount)}</dd>
          </div>
          {discount > 0 && (
            <div>
              <dt>Discount</dt>
              <dd>-{formatCurrency(discount)}</dd>
            </div>
          )}
          <div className="paper-total">
            <dt>Total</dt>
            <dd>{formatCurrency(total)}</dd>
          </div>
        </dl>

        <p className="paper-terms">
          Payment is due within 30 days. Please use the invoice number as your
          reference.
        </p>
      </div>
    </section>
  );
}

export default InvoicePreview;
