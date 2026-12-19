import React, { useState } from "react";
import { formatCurrency } from "../utils/calculations";
import { TYPE_NAMES, describeDocument, getType } from "../utils/documents";
import { downloadInvoicePdf } from "../utils/invoicePdf";
import { useToast } from "../context/ToastContext";
import Icon from "./Icon";
import "./InvoicePreview.css";

// The quotation or invoice as the customer will see it, filling in as the form
// is typed.
function InvoicePreview({ invoice }) {
  const toast = useToast();
  const [isMakingPdf, setIsMakingPdf] = useState(false);

  const { companyData, items, invoiceNumber, invoiceDate } = invoice;
  const details = describeDocument(invoice);

  const missing = [
    !companyData.companyName && "your company name",
    !companyData.customerName && "a customer name",
    items.length === 0 && "an item",
  ].filter(Boolean);
  const isReady = missing.length === 0;

  const handleDownloadPdf = async () => {
    setIsMakingPdf(true);
    try {
      await downloadInvoicePdf(invoice);
      toast.success(`${invoiceNumber}.pdf downloaded`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Could not make the PDF. Please try again.");
    } finally {
      setIsMakingPdf(false);
    }
  };

  const handleDownloadJson = () => {
    const data = { ...invoice, currency: "ZAR" };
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
    <section
      className="preview-panel"
      aria-label={`${TYPE_NAMES[getType(invoice)]} preview`}
    >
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
            <strong>{details.title}</strong>
            <p>{invoiceNumber}</p>
            <p>{invoiceDate}</p>
            {details.reference && <p>{details.reference}</p>}
          </div>
        </header>

        <div className="paper-customer">
          <small>{details.customerLabel}</small>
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
          {details.rows.map(([label, amount]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{amount}</dd>
            </div>
          ))}
          <div className="paper-total">
            <dt>{details.total[0]}</dt>
            <dd>{details.total[1]}</dd>
          </div>
          {details.rowsAfterTotal.map(([label, amount]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{amount}</dd>
            </div>
          ))}
        </dl>

        <p className="paper-terms">{details.terms}</p>
      </div>
    </section>
  );
}

export default InvoicePreview;
