// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";
import "./theme.css";
import Root from "./Root";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ModalProvider } from "./context/ModalContext";
import ToastContainer from "./components/Toast/Toast";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <ToastProvider>
      <ModalProvider>
        <AuthProvider>
          <Root />
          <ToastContainer />
        </AuthProvider>
      </ModalProvider>
    </ToastProvider>
  </React.StrictMode>
);
