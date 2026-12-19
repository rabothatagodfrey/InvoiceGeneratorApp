import React from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./AccountBar.css";

const AccountBar = () => {
  const { user, signOut } = useAuth();
  const toast = useToast();

  const handleSignOut = () => signOut().catch((error) => toast.error(error.message));

  return (
    <div className="account-bar">
      <span className="account-name">
        {user.account.companyName && <strong>{user.account.companyName} · </strong>}
        {user.login}
      </span>
      <button onClick={handleSignOut}>Sign out</button>
    </div>
  );
};

export default AccountBar;
