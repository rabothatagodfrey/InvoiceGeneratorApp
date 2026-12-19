import React from "react";
import { useAuth } from "../../context/AuthContext";
import Field from "./Field";
import { useForm } from "./useForm";
import AuthLayout from "./AuthLayout";

// Shown to staff who signed in with a temporary password.
const ChoosePassword = () => {
  const { changePassword, signOut, user } = useAuth();
  const form = useForm(
    { currentPassword: "", password: "", confirmPassword: "" },
    changePassword,
  );

  return (
    <AuthLayout title="Choose your password">
      <p className="auth-intro">
        You signed in as {user.login} with a temporary password. Choose your own
        to continue.
      </p>
      <form onSubmit={form.handleSubmit}>
        <Field
          label="Temporary password"
          type="password"
          autoComplete="current-password"
          {...form.fieldProps("currentPassword")}
        />
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          {...form.fieldProps("password")}
        />
        <Field
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          {...form.fieldProps("confirmPassword")}
        />
        {form.formError && (
          <p className="auth-error" role="alert">
            {form.formError}
          </p>
        )}
        <button className="auth-submit" disabled={form.isSubmitting}>
          {form.isSubmitting ? "Saving…" : "Save and continue"}
        </button>
      </form>
      <p className="auth-switch">
        <button type="button" onClick={() => signOut().catch(() => {})}>
          Sign out
        </button>
      </p>
    </AuthLayout>
  );
};

export default ChoosePassword;
