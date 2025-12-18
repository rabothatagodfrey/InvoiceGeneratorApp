import React, { useState } from "react";
import { useToast } from "../context/ToastContext";
import "./ItemForm.css";

function ItemForm({ onAddItem }) {
  const toast = useToast();

  const [item, setItem] = useState({
    name: "",
    description: "",
    quantity: 1,
    price: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setItem((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!item.name.trim()) {
      newErrors.name = "Item name is required";
    }

    if (!item.price || Number(item.price) <= 0) {
      newErrors.price = "Valid price is required";
    }

    if (!item.quantity || Number(item.quantity) < 1) {
      newErrors.quantity = "Quantity must be at least 1";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    onAddItem({
      ...item,
      id: Date.now(),
      quantity: Number(item.quantity),
      price: Number(item.price),
    });

    setItem({
      name: "",
      description: "",
      quantity: 1,
      price: "",
    });
    setErrors({});
  };

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <div className="item-form-grid">
        <div className={`form-group ${errors.name ? "has-error" : ""}`}>
          <label htmlFor="itemName">Item Name *</label>
          <input
            type="text"
            id="itemName"
            name="name"
            value={item.name}
            onChange={handleChange}
            placeholder="Product or service name"
            className={errors.name ? "input-error" : ""}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="itemDescription">Description</label>
          <input
            type="text"
            id="itemDescription"
            name="description"
            value={item.description}
            onChange={handleChange}
            placeholder="Brief description (optional)"
          />
        </div>

        <div className={`form-group ${errors.quantity ? "has-error" : ""}`}>
          <label htmlFor="itemQuantity">Quantity *</label>
          <input
            type="number"
            id="itemQuantity"
            name="quantity"
            value={item.quantity}
            onChange={handleChange}
            min="1"
            className={errors.quantity ? "input-error" : ""}
          />
          {errors.quantity && (
            <span className="error-message">{errors.quantity}</span>
          )}
        </div>

        <div className={`form-group ${errors.price ? "has-error" : ""}`}>
          <label htmlFor="itemPrice">Unit Price (R) *</label>
          <div className="price-input-wrapper">
            <span className="currency-symbol">R</span>
            <input
              type="number"
              id="itemPrice"
              name="price"
              value={item.price}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              className={`price-input ${errors.price ? "input-error" : ""}`}
            />
          </div>
          {errors.price && (
            <span className="error-message">{errors.price}</span>
          )}
        </div>

        <button type="submit" className="add-item-btn">
          ➕ Add Item
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
