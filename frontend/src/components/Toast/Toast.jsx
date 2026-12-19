import React from "react";
import { useToast } from "../../context/ToastContext";
import Icon from "../Icon";
import "./Toast.css";

const ICONS = {
  success: "check",
  error: "alert",
  warning: "alert",
  info: "info",
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toasts" role="status">
      {toasts.map(({ id, type, message }) => (
        <div key={id} className={`toast is-${type}`}>
          <Icon name={ICONS[type]} />
          <p>{message}</p>
          <button
            type="button"
            aria-label="Close"
            onClick={() => removeToast(id)}
          >
            <Icon name="close" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
