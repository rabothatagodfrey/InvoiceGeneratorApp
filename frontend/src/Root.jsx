import React, { useEffect, useState } from "react";
import App from "./App";
import AccountBar from "./components/AccountBar";
import ChoosePassword from "./components/Auth/ChoosePassword";
import TeamSettings from "./components/Team/TeamSettings";
import { useAuth } from "./context/AuthContext";
import { InvoiceProvider } from "./context/InvoiceContext";
import Visitor from "./Visitor";

const SignedIn = ({ user }) => {
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const managesTeam = user.account.type === "company" && user.role === "admin";

  return (
    <InvoiceProvider>
      <AccountBar onOpenTeam={managesTeam ? () => setIsTeamOpen(true) : null} />
      {isTeamOpen && <TeamSettings onClose={() => setIsTeamOpen(false)} />}
      {/* Hidden rather than removed, so an unfinished invoice is not lost. */}
      <div hidden={isTeamOpen}>
        <App />
      </div>
    </InvoiceProvider>
  );
};

// Decides what to show: the visitor pages, choose a password, or the invoice app.
const Root = () => {
  const { user, isLoading, loadError, loadUser } = useAuth();

  // Forget the sign-in page once signed in, so signing out shows the landing page.
  useEffect(() => {
    if (user) window.history.replaceState(null, "", window.location.pathname);
  }, [user]);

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

  if (!user) return <Visitor />;
  if (user.mustChangePassword) return <ChoosePassword />;

  return <SignedIn user={user} />;
};

export default Root;
