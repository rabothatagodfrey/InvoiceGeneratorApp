import React, { useEffect, useRef, useState } from "react";
import App from "./App";
import AccountBar from "./components/AccountBar";
import AuthLayout from "./components/Auth/AuthLayout";
import ChoosePassword from "./components/Auth/ChoosePassword";
import Loader from "./components/Loader/Loader";
import TeamSettings from "./components/Team/TeamSettings";
import { useAuth } from "./context/AuthContext";
import { InvoiceProvider } from "./context/InvoiceContext";
import Visitor from "./Visitor";

// Long enough for the loader to write out one invoice.
const WELCOME_MS = 1400;

// `isArriving` is true for someone who just signed in, not for a page refresh.
const SignedIn = ({ user, isArriving }) => {
  const [isWelcoming, setIsWelcoming] = useState(isArriving);
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const managesTeam = user.account.type === "company" && user.role === "admin";

  useEffect(() => {
    const timer = setTimeout(() => setIsWelcoming(false), WELCOME_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <InvoiceProvider>
      {isArriving && (
        <Loader label="Opening your invoices" isDone={!isWelcoming} />
      )}
      {/* Not shown until the loader is done, so the page never flashes first. */}
      <div hidden={isWelcoming}>
        <AccountBar
          onOpenTeam={managesTeam ? () => setIsTeamOpen(true) : null}
        />
        {isTeamOpen && <TeamSettings onClose={() => setIsTeamOpen(false)} />}
        {/* Hidden rather than removed, so an unfinished invoice is not lost. */}
        <div hidden={isTeamOpen}>
          <App />
        </div>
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

  // Remembers that the landing page was shown, so signing in gets a welcome.
  const sawLanding = useRef(false);
  useEffect(() => {
    if (!user && !isLoading) sawLanding.current = true;
  }, [user, isLoading]);

  if (isLoading) return <Loader label="Loading" isPatient />;

  if (loadError) {
    return (
      <AuthLayout title="Something is not running">
        <p className="auth-intro" role="alert">
          {loadError}
        </p>
        <button className="auth-submit" onClick={loadUser}>
          Try again
        </button>
      </AuthLayout>
    );
  }

  if (!user) return <Visitor />;
  if (user.mustChangePassword) return <ChoosePassword />;

  return <SignedIn user={user} isArriving={sawLanding.current} />;
};

export default Root;
