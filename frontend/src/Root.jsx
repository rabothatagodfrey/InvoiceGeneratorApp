import React from "react";
import App from "./App";
import AccountBar from "./components/AccountBar";
import AuthScreen from "./components/Auth/AuthScreen";
import ChoosePassword from "./components/Auth/ChoosePassword";
import { useAuth } from "./context/AuthContext";
import { InvoiceProvider } from "./context/InvoiceContext";

// Decides what to show: sign in, choose a password, or the invoice app.
const Root = () => {
  const { user, isLoading, loadError, loadUser } = useAuth();

  if (isLoading) return null;

  if (loadError) {
    return (
      <main className="auth-page">
        <div className="auth-card" role="alert">
          <h1>Something is not running</h1>
          <p className="auth-intro">{loadError}</p>
          <button className="auth-submit" onClick={loadUser}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!user) return <AuthScreen />;
  if (user.mustChangePassword) return <ChoosePassword />;

  return (
    <InvoiceProvider>
      <AccountBar />
      <App />
    </InvoiceProvider>
  );
};

export default Root;
