import React, { createContext, useContext, useState, useCallback } from "react";
import Modal from "../components/Modal/Modal";

const ModalContext = createContext(null);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};

export const ModalProvider = ({ children }) => {
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    confirmText: "Confirm",
    cancelText: "Cancel",
    showCancel: true,
    onConfirm: () => {},
  });

  const openModal = useCallback((config) => {
    setModalConfig({
      isOpen: true,
      title: config.title || "Confirm",
      message: config.message || "Are you sure?",
      type: config.type || "info",
      confirmText: config.confirmText || "Confirm",
      cancelText: config.cancelText || "Cancel",
      showCancel: config.showCancel !== false,
      onConfirm: config.onConfirm || (() => {}),
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  // Convenience methods
  const confirm = useCallback(
    (message, onConfirm, options = {}) => {
      openModal({
        title: options.title || "Confirm Action",
        message,
        type: "question",
        onConfirm,
        ...options,
      });
    },
    [openModal]
  );

  const warning = useCallback(
    (message, onConfirm, options = {}) => {
      openModal({
        title: options.title || "Warning",
        message,
        type: "warning",
        onConfirm,
        ...options,
      });
    },
    [openModal]
  );

  const danger = useCallback(
    (message, onConfirm, options = {}) => {
      openModal({
        title: options.title || "Are you sure?",
        message,
        type: "danger",
        confirmText: options.confirmText || "Delete",
        onConfirm,
        ...options,
      });
    },
    [openModal]
  );

  const value = {
    openModal,
    closeModal,
    confirm,
    warning,
    danger,
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        showCancel={modalConfig.showCancel}
      />
    </ModalContext.Provider>
  );
};

export default ModalContext;
