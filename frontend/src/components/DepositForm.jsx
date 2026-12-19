import React from "react";
import Choice from "./Choice";
import Field from "./Auth/Field";

const KINDS = { percent: "Percent", amount: "Rand" };

// Whether the customer must pay something before the work starts.
const DepositForm = ({ deposit, setDeposit }) => (
  <section className="editor-card">
    <div className="deposit-switch">
      <div>
        <h2>
          <label htmlFor="depositRequired">Deposit required</label>
        </h2>
        <small>The customer pays part of the total before you start</small>
      </div>
      <input
        id="depositRequired"
        type="checkbox"
        role="switch"
        checked={Boolean(deposit)}
        onChange={(event) =>
          setDeposit(
            event.target.checked ? { type: "percent", value: 50 } : null,
          )
        }
      />
    </div>
    {deposit && (
      <div className="deposit-amount">
        <Field
          id="depositValue"
          label={deposit.type === "percent" ? "Deposit (%)" : "Deposit (R)"}
          type="number"
          inputMode="decimal"
          min="0"
          max={deposit.type === "percent" ? "100" : undefined}
          step="any"
          required={false}
          value={deposit.value || ""}
          onChange={(event) =>
            setDeposit({ ...deposit, value: Number(event.target.value) })
          }
        />
        <Choice
          label="How to set the deposit"
          options={KINDS}
          value={deposit.type}
          onChange={(type) => {
            if (type !== deposit.type) setDeposit({ type, value: 0 });
          }}
        />
      </div>
    )}
  </section>
);

export default DepositForm;
