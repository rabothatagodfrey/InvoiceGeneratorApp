import React from "react";
import { useAuth } from "../../context/AuthContext";
import Field from "./Field";
import { useForm } from "./useForm";

const SignInForm = () => {
  const { signIn } = useAuth();
  const form = useForm({ login: "", password: "" }, ({ login, password }) =>
    signIn(login, password),
  );

  return (
    <form onSubmit={form.handleSubmit}>
      <Field
        label="Email or username"
        autoComplete="username"
        autoCapitalize="none"
        {...form.fieldProps("login")}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        {...form.fieldProps("password")}
      />
      {form.formError && (
        <p className="auth-error" role="alert">
          {form.formError}
        </p>
      )}
      <button className="auth-submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
};

export default SignInForm;
