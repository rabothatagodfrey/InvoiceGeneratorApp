import React from "react";
import "./CompanyInfo.css";

function CompanyInfo({ companyData, setCompanyData }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="company-info">
      <h2>🏢 Company Information</h2>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="companyName">Company Name *</label>
          <input
            type="text"
            id="companyName"
            name="companyName"
            value={companyData.companyName}
            onChange={handleChange}
            placeholder="Enter your company name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="companyEmail">Email</label>
          <input
            type="email"
            id="companyEmail"
            name="companyEmail"
            value={companyData.companyEmail}
            onChange={handleChange}
            placeholder="company@email.com"
          />
        </div>

        <div className="form-group">
          <label htmlFor="companyPhone">Phone</label>
          <input
            type="tel"
            id="companyPhone"
            name="companyPhone"
            value={companyData.companyPhone}
            onChange={handleChange}
            placeholder="+1 234 567 8900"
          />
        </div>

        <div className="form-group">
          <label htmlFor="companyAddress">Address</label>
          <input
            type="text"
            id="companyAddress"
            name="companyAddress"
            value={companyData.companyAddress}
            onChange={handleChange}
            placeholder="123 Business Street, City"
          />
        </div>
      </div>

      <div className="divider">
        <h3>👤 Bill To (Customer)</h3>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="customerName">Customer Name *</label>
          <input
            type="text"
            id="customerName"
            name="customerName"
            value={companyData.customerName}
            onChange={handleChange}
            placeholder="Customer name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="customerEmail">Customer Email</label>
          <input
            type="email"
            id="customerEmail"
            name="customerEmail"
            value={companyData.customerEmail}
            onChange={handleChange}
            placeholder="customer@email.com"
          />
        </div>
      </div>
    </div>
  );
}

export default CompanyInfo;
