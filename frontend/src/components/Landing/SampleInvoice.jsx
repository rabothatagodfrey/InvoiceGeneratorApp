import React, { useState } from "react";
import {
  calculateSubtotal,
  calculateTotal,
  calculateVAT,
  DEFAULT_VAT_RATE,
  formatCurrency,
} from "../../utils/calculations";

const TRADES = [
  {
    name: "Plumber",
    business: "Your plumbing business",
    items: [
      { id: 1, name: "Geyser replacement", quantity: 1, price: 8950 },
      { id: 2, name: "Labour, per hour", quantity: 3, price: 480 },
    ],
  },
  {
    name: "Caterer",
    business: "Your catering business",
    items: [
      { id: 1, name: "Buffet lunch, per guest", quantity: 60, price: 185 },
      { id: 2, name: "Tent and tables", quantity: 1, price: 3200 },
    ],
  },
  {
    name: "Hair salon",
    business: "Your salon",
    items: [
      { id: 1, name: "Knotless braids", quantity: 2, price: 850 },
      { id: 2, name: "Wash and treatment", quantity: 2, price: 220 },
    ],
  },
  {
    name: "Designer",
    business: "Your design studio",
    items: [
      { id: 1, name: "Logo design", quantity: 1, price: 4500 },
      { id: 2, name: "Web page", quantity: 5, price: 1200 },
    ],
  },
];

const CURRENCIES = [
  { code: "ZAR", name: "South African rand" },
  { code: "BWP", name: "Botswana pula" },
  { code: "NAD", name: "Namibian dollar" },
  { code: "USD", name: "US dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British pound" },
];

const MAX_VALUE = 999999;

// A small working invoice, so visitors can try the app before signing up.
const SampleInvoice = () => {
  const [trade, setTrade] = useState(TRADES[0]);
  const [items, setItems] = useState(TRADES[0].items);
  const [currency, setCurrency] = useState("ZAR");
  const [isPaid, setIsPaid] = useState(false);

  const chooseTrade = (next) => {
    setTrade(next);
    setItems(next.items);
    setIsPaid(false);
  };

  const updateItem = (id, field, value) => {
    const number = Math.min(Math.max(Number(value) || 0, 0), MAX_VALUE);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: number } : item,
      ),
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
      <div className="sample-trades" role="group" aria-label="Kind of business">
        {TRADES.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={option === trade}
            onClick={() => chooseTrade(option)}
          >
            {option.name}
          </button>
        ))}
      </div>

      <div className="sample-sheet">
        <div className="sample-head">
          <div>
            <h2>Tax invoice</h2>
            <p>{trade.business}</p>
          </div>
          <label>
            Currency
            <select
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
            >
              {CURRENCIES.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <table>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Qty</th>
              <th scope="col">Price</th>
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
            <dd>{formatCurrency(subtotal, currency)}</dd>
          </div>
          <div>
            <dt>VAT at {DEFAULT_VAT_RATE}%</dt>
            <dd>{formatCurrency(vat, currency)}</dd>
          </div>
          <div className="sample-total">
            <dt>Total due</dt>
            <dd aria-live="polite">
              {formatCurrency(calculateTotal(subtotal, vat), currency)}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className="sample-pay"
          onClick={() => setIsPaid(!isPaid)}
        >
          {isPaid ? "Mark as unpaid" : "Mark as paid"}
        </button>
        <span className="sample-stamp" role="status">
          {isPaid && <span>Paid</span>}
        </span>
      </div>
    </section>
  );
};

export default SampleInvoice;
