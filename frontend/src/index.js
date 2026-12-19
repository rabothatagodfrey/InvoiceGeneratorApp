// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { ToastProvider } from "./context/ToastContext";
import { ModalProvider } from "./context/ModalContext";
import { InvoiceProvider } from "./context/InvoiceContext";
import ToastContainer from "./components/Toast/Toast";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ToastProvider>
      <ModalProvider>
        <InvoiceProvider>
          <App />
          <ToastContainer />
        </InvoiceProvider>
      </ModalProvider>
    </ToastProvider>
  </React.StrictMode>
);
