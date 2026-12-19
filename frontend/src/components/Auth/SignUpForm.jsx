import React from "react";
import { useAuth } from "../../context/AuthContext";
import AuthCard from "./AuthCard";
import Field from "./Field";
import { useForm } from "./useForm";

const ACCOUNT_TYPES = [
  {
    value: "individual",
    label: "Just me",
    note: "Individual vendor",
  },
  { value: "company", label: "My company", note: "Registered business" },
];

const SignUpForm = ({ initialType }) => {
  const { signUp } = useAuth();
  const form = useForm(
    {
      accountType: initialType,
      companyName: "",
      registrationNumber: "",
      ownerName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    signUp,
  );
  const isCompany = form.values.accountType === "company";

  const { companyName, registrationNumber, email } = form.values;

  return (
    <AuthCard
      title="Create your account"
      from={isCompany ? companyName || "Your company" : email || "Your email"}
      detail={isCompany && (registrationNumber || "Registration number")}
    >
      <form onSubmit={form.handleSubmit}>
        <fieldset className="account-types">
          <legend>How will you use the app?</legend>
          {ACCOUNT_TYPES.map(({ value, label, note }) => (
            <label key={value}>
              <input
                type="radio"
                name="accountType"
                value={value}
                checked={form.values.accountType === value}
                onChange={() =>
                  form.setValues((prev) => ({ ...prev, accountType: value }))
                }
              />
              <span>
                {label}
                <small>{note}</small>
              </span>
            </label>
          ))}
        </fieldset>

        {isCompany && (
          <>
            <div className="auth-pair">
              <Field
                label="Company name"
                autoComplete="organization"
                {...form.fieldProps("companyName")}
              />
              <Field
                label="Registration number"
                placeholder="2026/123456/07"
                {...form.fieldProps("registrationNumber")}
              />
            </div>
            <Field
              label="Registered owner"
              autoComplete="name"
              {...form.fieldProps("ownerName")}
            />
          </>
        )}
        <Field
          label={isCompany ? "Owner email address" : "Email address"}
          type="email"
          autoComplete="email"
          {...form.fieldProps("email")}
        />
        <div className="auth-pair">
          <Field
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters"
            {...form.fieldProps("password")}
          />
          <Field
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            {...form.fieldProps("confirmPassword")}
          />
        </div>
        {form.formError && (
          <p className="auth-error" role="alert">
            {form.formError}
          </p>
        )}
        <button className="auth-submit" disabled={form.isSubmitting}>
          {form.isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <a href="#sign-in">Sign in</a>
      </p>
    </AuthCard>
  );
};

export default SignUpForm;
