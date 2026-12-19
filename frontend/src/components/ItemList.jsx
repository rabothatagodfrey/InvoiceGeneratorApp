import React from "react";
import { formatCurrency } from "../utils/calculations";
import "./ItemList.css";

function ItemList({ items, onRemoveItem, onUpdateItem }) {
  if (items.length === 0) {
    return (
      <div className="item-list-empty">
        <div className="empty-icon">📦</div>
        <h3>No items added yet</h3>
        <p>Add your first item using the form above</p>
      </div>
    );
  }

  return (
    <div className="item-list">
      <div className="item-count">
        <span>
          {items.length} item{items.length !== 1 ? "s" : ""}
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Item</th>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id}>
              <td className="item-number">{index + 1}</td>
              <td className="item-name">{item.name}</td>
              <td className="item-description">{item.description || "-"}</td>
              <td className="item-quantity">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    onUpdateItem(item.id, "quantity", Number(e.target.value))
                  }
                  min="1"
                  className="qty-input"
                />
              </td>
              <td className="item-price">{formatCurrency(item.price)}</td>
              <td className="item-total">
                {formatCurrency(item.quantity * item.price)}
              </td>
              <td className="item-action">
                <button
                  className="remove-btn"
                  onClick={() => onRemoveItem(item.id)}
                  title="Remove item"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ItemList;
