import React from "react";
import { useAuth } from "../../context/AuthContext";
import Field from "./Field";
import { useForm } from "./useForm";

const ACCOUNT_TYPES = [
  { value: "individual", label: "Individual vendor" },
  { value: "company", label: "Company" },
];

const SignUpForm = ({ accountType, onChangeType }) => {
  const { signUp } = useAuth();
  const form = useForm(
    {
      companyName: "",
      registrationNumber: "",
      ownerName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    (values) => signUp({ ...values, accountType }),
  );
  const isCompany = accountType === "company";

  return (
    <form onSubmit={form.handleSubmit}>
      <fieldset className="account-types">
        <legend>How will you use the app?</legend>
        {ACCOUNT_TYPES.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="accountType"
              value={value}
              checked={accountType === value}
              onChange={() => onChangeType(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      {isCompany && (
        <>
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
      {form.formError && (
        <p className="auth-error" role="alert">
          {form.formError}
        </p>
      )}
      <button className="auth-submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
};

export default SignUpForm;
