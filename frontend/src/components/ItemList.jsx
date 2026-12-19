import React from "react";
import { formatCurrency } from "../utils/calculations";
import Icon from "./Icon";

function ItemList({ items, onRemoveItem, onUpdateItem }) {
  if (items.length === 0) return null;

  const setQuantity = (item, quantity) =>
    onUpdateItem(item.id, "quantity", Math.max(1, quantity));

  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id}>
          <div className="item-name">
            <strong>{item.name}</strong>
            <small>
              {item.description && `${item.description}, `}
              {formatCurrency(item.price)} each
            </small>
          </div>
          <div className="item-quantity">
            <button
              type="button"
              aria-label={`One less ${item.name}`}
              disabled={item.quantity <= 1}
              onClick={() => setQuantity(item, item.quantity - 1)}
            >
              <Icon name="minus" />
            </button>
            <input
              type="number"
              min="1"
              step="any"
              inputMode="decimal"
              aria-label={`Quantity of ${item.name}`}
              // An empty box is easier to type into than a 0.
              value={item.quantity || ""}
              onChange={(event) =>
                onUpdateItem(item.id, "quantity", Number(event.target.value))
              }
              onBlur={() => setQuantity(item, item.quantity)}
            />
            <button
              type="button"
              aria-label={`One more ${item.name}`}
              onClick={() => setQuantity(item, item.quantity + 1)}
            >
              <Icon name="plus" />
            </button>
          </div>
          <span className="item-total">
            {formatCurrency(item.quantity * item.price)}
          </span>
          <button
            type="button"
            className="icon-button is-danger"
            aria-label={`Remove ${item.name}`}
            onClick={() => onRemoveItem(item.id)}
          >
            <Icon name="trash" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default ItemList;
