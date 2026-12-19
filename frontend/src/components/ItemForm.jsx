import React, { useState } from "react";
import Field from "./Auth/Field";
import Icon from "./Icon";

const EMPTY_ITEM = { name: "", description: "", quantity: 1, price: "" };

function ItemForm({ onAddItem }) {
  const [item, setItem] = useState(EMPTY_ITEM);
  const [errors, setErrors] = useState({});

  const fieldProps = (name) => ({
    name,
    value: item[name],
    error: errors[name],
    onChange: (event) => {
      setItem((prev) => ({ ...prev, [name]: event.target.value }));
      setErrors((prev) => ({ ...prev, [name]: null }));
    },
  });

  const findErrors = () => {
    const found = {};
    if (!item.name.trim()) found.name = "Say what you are charging for";
    if (!(Number(item.quantity) >= 1)) found.quantity = "At least 1";
    if (!(Number(item.price) > 0)) found.price = "Enter a price";
    return found;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = findErrors();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onAddItem({
      ...item,
      id: Date.now(),
      quantity: Number(item.quantity),
      price: Number(item.price),
    });
    setItem(EMPTY_ITEM);
    // Ready for the next item without reaching for the mouse.
    document.getElementById("itemName").focus();
  };

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      <div className="editor-grid">
        <Field
          id="itemName"
          label="Item"
          placeholder="Geyser replacement"
          {...fieldProps("name")}
        />
        <Field
          id="itemDescription"
          label="Description (optional)"
          required={false}
          placeholder="150 litre, parts included"
          {...fieldProps("description")}
        />
      </div>
      <div className="item-form-row">
        <Field
          id="itemQuantity"
          label="Quantity"
          type="number"
          inputMode="decimal"
          min="1"
          step="any"
          {...fieldProps("quantity")}
        />
        <Field
          id="itemPrice"
          label="Price each (R)"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0.00"
          {...fieldProps("price")}
        />
        <button type="submit" className="pill">
          <Icon name="plus" /> Add item
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
