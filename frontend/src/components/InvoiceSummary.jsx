import React from "react";
import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  formatCurrency,
  DEFAULT_VAT_RATE,
} from "../utils/calculations";
import "./InvoiceSummary.css";

function InvoiceSummary({ items, vatRate, setVatRate, discount, setDiscount }) {
  const subtotal = calculateSubtotal(items);
  const vatAmount = calculateVAT(subtotal, vatRate);
  const total = calculateTotal(subtotal, vatAmount, discount);

  return (
    <div className="invoice-summary">
      <h2>💰 Invoice Summary</h2>

      <div className="summary-content">
        <div className="summary-controls">
          <div className="control-group">
            <label htmlFor="vatRate">VAT Rate (%)</label>
            <div className="input-with-hint">
              <input
                type="number"
                id="vatRate"
                value={vatRate}
                onChange={(e) => setVatRate(Number(e.target.value))}
                min="0"
                max="100"
                step="0.5"
              />
              <span className="hint">Standard SA VAT: {DEFAULT_VAT_RATE}%</span>
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="discount">Discount (R)</label>
            <input
              type="number"
              id="discount"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="summary-calculations">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <div className="summary-row">
            <span>VAT ({vatRate}%):</span>
            <span>{formatCurrency(vatAmount)}</span>
          </div>

          {discount > 0 && (
            <div className="summary-row discount">
              <span>Discount:</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
          )}

          <div className="summary-row total">
            <span>Total (incl. VAT):</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InvoiceSummary;
