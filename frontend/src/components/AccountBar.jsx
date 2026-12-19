import React from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./AccountBar.css";

const AccountBar = ({ onOpenTeam }) => {
  const { user, signOut } = useAuth();
  const toast = useToast();

  const handleSignOut = () =>
    signOut().catch((error) => toast.error(error.message));

  return (
    <div className="account-bar">
      <strong className="account-brand">Invoice Generator</strong>
      <span className="account-name">
        {user.account.companyName && <b>{user.account.companyName}</b>}
        <span>{user.login}</span>
      </span>
      {onOpenTeam && (
        <button className="pill" onClick={onOpenTeam}>
          Team
        </button>
      )}
      <button className="pill is-quiet" onClick={handleSignOut}>
        Sign out
      </button>
    </div>
  );
};

export default AccountBar;
