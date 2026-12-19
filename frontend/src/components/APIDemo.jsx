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
  const [isOpen, setIsOpen] = useState(false);
  const [requestData, setRequestData] = useState(
    JSON.stringify(exampleRequest, null, 2)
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
        toast.error(
          `Validation failed: ${validation.errors.length} error(s) found`
        );
        return;
      }

      // Generate invoice
      const invoice = generateInvoiceFromRequest(data);
      setResponse(invoice);
      setError(null);
      toast.success(`Invoice ${invoice.invoiceNumber} generated successfully!`);
    } catch (e) {
      setError([`Invalid JSON: ${e.message}`]);
      setResponse(null);
      toast.error("Invalid JSON format. Please check your input.");
    }
  };

  const handleCopyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2));
      toast.success("Response copied to clipboard!");
    }
  };

  const handleResetExample = () => {
    setRequestData(JSON.stringify(exampleRequest, null, 2));
    setResponse(null);
    setError(null);
    toast.info("Reset to example request");
  };

  return (
    <div className="api-demo">
      <button className="api-demo-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? "🔼 Hide" : "🔽 Show"} API Integration Demo
      </button>

      {isOpen && (
        <div className="api-demo-content">
          <h3>🔌 API Integration Demo</h3>
          <p className="api-description">
            Test the API endpoint that e-commerce platforms will use to generate
            invoices. Modify the JSON below and click "Generate Invoice" to see
            the response.
          </p>

          <div className="api-demo-grid">
            <div className="api-input">
              <div className="api-input-header">
                <h4>Request Body (JSON)</h4>
                <button
                  className="reset-example-btn"
                  onClick={handleResetExample}
                >
                  ↻ Reset
                </button>
              </div>
              <textarea
                value={requestData}
                onChange={(e) => setRequestData(e.target.value)}
                spellCheck="false"
              />
              <button className="generate-btn" onClick={handleGenerateInvoice}>
                🚀 Generate Invoice
              </button>
            </div>

            <div className="api-output">
              <div className="api-output-header">
                <h4>Response</h4>
                {response && (
                  <button className="copy-btn" onClick={handleCopyResponse}>
                    📋 Copy
                  </button>
                )}
              </div>

              {error && (
                <div className="error-box">
                  <div className="error-header">
                    <span className="error-icon">❌</span>
                    <strong>Validation Errors</strong>
                  </div>
                  <ul className="error-list">
                    {error.map((err, index) => (
                      <li key={index}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {response && (
                <div className="success-box">
                  <div className="success-header">
                    <span className="success-icon">✅</span>
                    <strong>Invoice Generated Successfully</strong>
                  </div>
                  <pre>{JSON.stringify(response, null, 2)}</pre>
                </div>
              )}

              {!error && !response && (
                <div className="placeholder-box">
                  <span className="placeholder-icon">📄</span>
                  <p>Click "Generate Invoice" to see the response</p>
                </div>
              )}
            </div>
          </div>

          <div className="api-endpoint-info">
            <h4>📡 Future API Endpoint</h4>
            <code>POST /api/invoices/generate</code>
            <p>
              When deployed as a backend service, external applications can send
              HTTP POST requests with the JSON structure above.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default APIDemo;
