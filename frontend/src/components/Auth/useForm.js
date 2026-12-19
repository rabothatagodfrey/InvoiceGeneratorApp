import { useState } from "react";

// Holds form values, the error to show, and whether a request is running.
export const useForm = (initialValues, onSubmit) => {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError({ message: err.message, field: err.field });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    error: error?.field === name ? error.message : null,
    onChange: (event) =>
      setValues((prev) => ({ ...prev, [name]: event.target.value })),
  });

  return {
    values,
    setValues,
    fieldProps,
    handleSubmit,
    isSubmitting,
    // An error that belongs to no single field.
    formError: error && !error.field ? error.message : null,
  };
};
