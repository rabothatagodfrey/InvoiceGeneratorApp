import React, { useState } from "react";
import {
  generateInvoiceFromRequest,
  validateInvoiceRequest,
  exampleRequest,
} from "../services/invoiceAPI";
import { useToast } from "../context/ToastContext";
import "./APIDemo.css";

function APIDemo() {
  const toast = useToast();
  const [requestData, setRequestData] = useState(
    JSON.stringify(exampleRequest, null, 2),
  );
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerateInvoice = () => {
    try {
      const data = JSON.parse(requestData);

      // Validate
      const validation = validateInvoiceRequest(data);
      if (!validation.isValid) {
        setError(validation.errors);
        setResponse(null);
        return;
      }

      // Generate invoice
      const invoice = generateInvoiceFromRequest(data);
      setResponse(invoice);
      setError(null);
    } catch (e) {
      setError([`The request is not valid JSON: ${e.message}`]);
      setResponse(null);
    }
  };

  const handleCopyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2));
      toast.success("Response copied");
    }
  };

  const handleResetExample = () => {
    setRequestData(JSON.stringify(exampleRequest, null, 2));
    setResponse(null);
    setError(null);
  };

  return (
    <details className="api-demo">
      <summary>For developers: try the invoice API</summary>
      <p>
        An online shop could send this to create an invoice. Change the request
        and see what comes back. It runs in this page for now.
      </p>

      <label htmlFor="apiRequest">Request</label>
      <textarea
        id="apiRequest"
        value={requestData}
        onChange={(event) => setRequestData(event.target.value)}
        spellCheck="false"
      />
      <div className="api-actions">
        <button
          type="button"
          className="pill is-main"
          onClick={handleGenerateInvoice}
        >
          Create invoice
        </button>
        <button type="button" className="pill" onClick={handleResetExample}>
          Reset
        </button>
      </div>

      {error && (
        <ul className="api-errors" role="alert">
          {error.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      {response && (
        <>
          <div className="api-response-title">
            <strong>Response</strong>
            <button type="button" className="pill" onClick={handleCopyResponse}>
              Copy
            </button>
          </div>
          <pre>{JSON.stringify(response, null, 2)}</pre>
        </>
      )}
    </details>
  );
}

export default APIDemo;
