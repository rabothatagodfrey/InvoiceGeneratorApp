import React, { useState } from "react";
import {
  calculateSubtotal,
  calculateTotal,
  calculateVAT,
  DEFAULT_VAT_RATE,
  formatCurrency,
} from "../../utils/calculations";

const SAMPLE_ITEMS = [
  { id: 1, name: "Geyser replacement, 150 litres", quantity: 1, price: 8950 },
  { id: 2, name: "Labour, per hour", quantity: 3, price: 480 },
];

const MAX_VALUE = 999999;

// A small working invoice, so visitors can see the totals follow their input.
const SampleInvoice = () => {
  const [items, setItems] = useState(SAMPLE_ITEMS);

  const updateItem = (id, field, value) => {
    const number = Math.min(Math.max(Number(value) || 0, 0), MAX_VALUE);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: number } : item))
    );
  };

  const subtotal = calculateSubtotal(items);
  const vat = calculateVAT(subtotal, DEFAULT_VAT_RATE);

  const numberInput = (item, field, label) => (
    <input
      type="number"
      min="0"
      step="any"
      max={MAX_VALUE}
      inputMode="decimal"
      aria-label={`${label} for ${item.name}`}
      // An empty box reads better than a 0 while someone is typing.
      value={item[field] || ""}
      placeholder="0"
      onChange={(event) => updateItem(item.id, field, event.target.value)}
    />
  );

  return (
    <section className="sample" aria-label="Sample invoice you can edit">
      <div className="sample-head">
        <h2>Tax invoice</h2>
        <p>
          Sample Plumbing
          <br />
          for A. Customer
        </p>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Qty</th>
            <th scope="col">Price (R)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{numberInput(item, "quantity", "Quantity")}</td>
              <td>{numberInput(item, "price", "Price")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div>
          <dt>VAT at {DEFAULT_VAT_RATE}%</dt>
          <dd>{formatCurrency(vat)}</dd>
        </div>
        <div className="sample-total">
          <dt>Total due</dt>
          <dd aria-live="polite">{formatCurrency(calculateTotal(subtotal, vat))}</dd>
        </div>
      </dl>

      <p className="sample-tip">Change a quantity or price to try it.</p>
    </section>
  );
};

export default SampleInvoice;
