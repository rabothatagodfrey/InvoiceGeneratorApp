import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import { useToast } from "../../context/ToastContext";
import { apiRequest } from "../../services/api";
import Field from "../Auth/Field";
import { useForm } from "../Auth/useForm";
import "../Auth/Auth.css";
import "./TeamSettings.css";

const TeamSettings = ({ onClose }) => {
  const { user } = useAuth();
  const modal = useModal();
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [loadError, setLoadError] = useState(null);
  // The login and temporary password to hand over. Never stored anywhere else.
  const [handover, setHandover] = useState(null);

  const loadMembers = useCallback(async () => {
    try {
      const data = await apiRequest("GET", "/team");
      setMembers(data.members);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const showHandover = ({ member, temporaryPassword }) => {
    setHandover({ login: member.login, password: temporaryPassword });
    return loadMembers();
  };

  const form = useForm({ username: "" }, async (values) => {
    const data = await apiRequest("POST", "/team", values);
    form.setValues({ username: "" });
    await showHandover(data);
  });

  const handleReset = (member) => {
    modal.warning(
      `${member.login} will be signed out and will need the new temporary password.`,
      async () => {
        try {
          await showHandover(
            await apiRequest("POST", `/team/${member.id}/reset-password`)
          );
        } catch (error) {
          toast.error(error.message);
        }
      },
      { title: "Reset Password", confirmText: "Reset password" }
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `Username: ${handover.login}\nTemporary password: ${handover.password}`
      );
      toast.success("Sign-in details copied");
    } catch {
      toast.error("Could not copy. Select the text instead.");
    }
  };

  return (
    <main className="team-page">
      <div className="team-card">
        <div className="team-header">
          <h1>Team</h1>
          <button className="team-button" onClick={onClose}>
            Back to invoices
          </button>
        </div>

        {handover && (
          <section className="team-handover" aria-live="polite">
            <h2>Give these details to your staff member</h2>
            <dl>
              <dt>Username</dt>
              <dd>{handover.login}</dd>
              <dt>Temporary password</dt>
              <dd>{handover.password}</dd>
            </dl>
            <p>
              This password is shown only once. They choose their own when they
              first sign in.
            </p>
            <button className="team-button" onClick={handleCopy}>
              Copy details
            </button>{" "}
            <button className="team-button" onClick={() => setHandover(null)}>
              Done
            </button>
          </section>
        )}

        {loadError && (
          <p className="auth-error" role="alert">
            {loadError}
          </p>
        )}
        <ul className="team-list">
          {members.map((member) => (
            <li key={member.id}>
              <div>
                <strong>{member.login}</strong>
                <span>
                  {member.role === "admin" ? "Admin" : "Staff"}
                  {member.mustChangePassword && " · temporary password"}
                </span>
              </div>
              {member.role === "staff" && (
                <button
                  className="team-button"
                  onClick={() => handleReset(member)}
                >
                  Reset password
                </button>
              )}
            </li>
          ))}
        </ul>

        <form className="team-form" onSubmit={form.handleSubmit}>
          <h2>Add a staff member</h2>
          <Field
            label="Username"
            autoComplete="off"
            autoCapitalize="none"
            maxLength={30}
            hint={`They will sign in as ${
              form.values.username.trim().toLowerCase() || "name"
            }@${user.account.slug}`}
            {...form.fieldProps("username")}
          />
          {form.formError && (
            <p className="auth-error" role="alert">
              {form.formError}
            </p>
          )}
          <button className="auth-submit" disabled={form.isSubmitting}>
            {form.isSubmitting ? "Adding…" : "Add and generate password"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default TeamSettings;
