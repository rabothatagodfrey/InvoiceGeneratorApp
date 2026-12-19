import React, { useEffect } from "react";
import Icon from "../Icon";
import "./Modal.css";

const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = "info",
  confirmText = "Confirm",
  cancelText = "Cancel",
  showCancel = true,
}) => {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-message"
      >
        {/* With nothing to choose, this is good news and not a question */}
        {!showCancel && (
          <span className="modal-done">
            <Icon name="check" />
          </span>
        )}
        <h2 id="modal-title">{title}</h2>
        <p id="modal-message">{message}</p>
        <div className="modal-actions">
          {showCancel && (
            <button className="pill" onClick={onClose} autoFocus>
              {cancelText}
            </button>
          )}
          <button
            autoFocus={!showCancel}
            className={`pill ${type === "danger" ? "is-danger" : "is-main"}`}
            onClick={() => {
              // Closed first, so that confirming can open another message.
              onClose();
              onConfirm();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
