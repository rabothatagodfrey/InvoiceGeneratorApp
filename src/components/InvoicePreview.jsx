// src/components/InvoicePreview.jsx
import React, { useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  formatCurrency,
} from "../utils/calculations";
import { useToast } from "../context/ToastContext";
import "./InvoicePreview.css";

function InvoicePreview({
  companyData,
  items,
  vatRate,
  discount,
  invoiceNumber,
  invoiceDate,
}) {
  const printRef = useRef();
  const toast = useToast();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const subtotal = calculateSubtotal(items);
  const vatAmount = calculateVAT(subtotal, vatRate);
  const total = calculateTotal(subtotal, vatAmount, discount);

  const isValid =
    companyData.companyName && companyData.customerName && items.length > 0;

  // Generate PDF using html2canvas and jsPDF
  const handleDownloadPDF = async () => {
    if (!printRef.current) return;

    setIsGeneratingPDF(true);
    toast.info("Generating PDF, please wait...");

    try {
      const element = printRef.current;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      const pdf = new jsPDF("p", "mm", "a4");
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${invoiceNumber}.pdf`);
      toast.success(`Invoice ${invoiceNumber} downloaded successfully!`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Generate PDF with manual layout (South African format)
  const handleDownloadPDFStyled = () => {
    setIsGeneratingPDF(true);
    toast.info("Generating styled PDF...");

    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPos = margin;

      // Colors
      const primaryColor = [102, 126, 234];
      const textDark = [51, 51, 51];
      const textLight = [100, 100, 100];
      const successColor = [39, 174, 96];

      // ============ HEADER ============
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...textDark);
      pdf.text(companyData.companyName, margin, yPos);
      yPos += 8;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...textLight);

      if (companyData.companyAddress) {
        pdf.text(companyData.companyAddress, margin, yPos);
        yPos += 5;
      }
      if (companyData.companyEmail) {
        pdf.text(`Email: ${companyData.companyEmail}`, margin, yPos);
        yPos += 5;
      }
      if (companyData.companyPhone) {
        pdf.text(`Phone: ${companyData.companyPhone}`, margin, yPos);
        yPos += 5;
      }

      // Invoice Title
      pdf.setFontSize(32);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...primaryColor);
      pdf.text("TAX INVOICE", pageWidth - margin, margin, { align: "right" });

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...textLight);
      pdf.text(`Invoice #: ${invoiceNumber}`, pageWidth - margin, margin + 12, {
        align: "right",
      });
      pdf.text(`Date: ${invoiceDate}`, pageWidth - margin, margin + 18, {
        align: "right",
      });

      // Divider
      yPos = Math.max(yPos, margin + 30) + 10;
      pdf.setDrawColor(...primaryColor);
      pdf.setLineWidth(0.8);
      pdf.line(margin, yPos, pageWidth - margin, yPos);
      yPos += 15;

      // ============ BILL TO ============
      pdf.setFillColor(248, 249, 255);
      pdf.roundedRect(margin, yPos - 5, pageWidth - margin * 2, 28, 3, 3, "F");

      pdf.setFontSize(9);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...primaryColor);
      pdf.text("BILL TO:", margin + 8, yPos + 3);

      pdf.setFontSize(14);
      pdf.setTextColor(...textDark);
      pdf.text(companyData.customerName, margin + 8, yPos + 12);

      if (companyData.customerEmail) {
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(...textLight);
        pdf.text(companyData.customerEmail, margin + 8, yPos + 19);
      }

      yPos += 35;

      // ============ ITEMS TABLE ============
      const tableWidth = pageWidth - margin * 2;

      // Table Header
      pdf.setFillColor(...primaryColor);
      pdf.roundedRect(margin, yPos, tableWidth, 12, 2, 2, "F");

      pdf.setFontSize(9);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(255, 255, 255);

      pdf.text("#", margin + 8, yPos + 8);
      pdf.text("DESCRIPTION", margin + 25, yPos + 8);
      pdf.text("QTY", margin + 105, yPos + 8);
      pdf.text("UNIT PRICE", margin + 125, yPos + 8);
      pdf.text("AMOUNT", margin + 155, yPos + 8);

      yPos += 15;

      // Table Rows
      pdf.setFont("helvetica", "normal");

      items.forEach((item, index) => {
        if (yPos > pageHeight - 80) {
          pdf.addPage();
          yPos = margin;
        }

        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 255);
          pdf.rect(margin, yPos - 4, tableWidth, 14, "F");
        }

        pdf.setFontSize(9);
        pdf.setTextColor(180, 180, 180);
        pdf.text(String(index + 1), margin + 8, yPos + 4);

        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...textDark);
        const itemName =
          item.name.length > 40
            ? item.name.substring(0, 40) + "..."
            : item.name;
        pdf.text(itemName, margin + 25, yPos + 4);

        pdf.setFont("helvetica", "normal");
        pdf.text(String(item.quantity), margin + 108, yPos + 4);

        pdf.setTextColor(...textLight);
        pdf.text(formatCurrency(item.price), margin + 125, yPos + 4);

        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(...textDark);
        pdf.text(
          formatCurrency(item.quantity * item.price),
          margin + 155,
          yPos + 4
        );

        yPos += 14;
      });

      yPos += 10;

      // ============ SUMMARY ============
      const summaryWidth = 90;
      const summaryX = pageWidth - margin - summaryWidth;

      pdf.setFillColor(250, 250, 255);
      pdf.setDrawColor(230, 230, 230);
      pdf.roundedRect(
        summaryX,
        yPos,
        summaryWidth,
        discount > 0 ? 70 : 58,
        3,
        3,
        "FD"
      );

      let summaryY = yPos + 12;

      // Subtotal
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...textLight);
      pdf.text("Subtotal (excl. VAT):", summaryX + 8, summaryY);
      pdf.setTextColor(...textDark);
      pdf.text(
        formatCurrency(subtotal),
        summaryX + summaryWidth - 8,
        summaryY,
        { align: "right" }
      );
      summaryY += 12;

      // VAT
      pdf.setTextColor(...textLight);
      pdf.text(`VAT (${vatRate}%):`, summaryX + 8, summaryY);
      pdf.setTextColor(...textDark);
      pdf.text(
        formatCurrency(vatAmount),
        summaryX + summaryWidth - 8,
        summaryY,
        { align: "right" }
      );
      summaryY += 12;

      // Discount
      if (discount > 0) {
        pdf.setTextColor(...textLight);
        pdf.text("Discount:", summaryX + 8, summaryY);
        pdf.setTextColor(...successColor);
        pdf.text(
          `-${formatCurrency(discount)}`,
          summaryX + summaryWidth - 8,
          summaryY,
          { align: "right" }
        );
        summaryY += 12;
      }

      // Total line
      pdf.setDrawColor(...primaryColor);
      pdf.setLineWidth(0.5);
      pdf.line(
        summaryX + 5,
        summaryY - 2,
        summaryX + summaryWidth - 5,
        summaryY - 2
      );
      summaryY += 8;

      // Total
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...primaryColor);
      pdf.text("TOTAL (incl. VAT):", summaryX + 8, summaryY);
      summaryY += 8;
      pdf.setFontSize(16);
      pdf.text(formatCurrency(total), summaryX + summaryWidth - 8, summaryY, {
        align: "right",
      });

      // ============ FOOTER ============
      const footerY = pageHeight - 30;

      pdf.setDrawColor(230, 230, 230);
      pdf.setLineWidth(0.3);
      pdf.line(margin, footerY - 10, pageWidth - margin, footerY - 10);

      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(...textDark);
      pdf.text("Thank you for your business!", pageWidth / 2, footerY, {
        align: "center",
      });

      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...textLight);
      pdf.text(
        "Payment is due within 30 days. Please include the invoice number on your payment.",
        pageWidth / 2,
        footerY + 6,
        { align: "center" }
      );

      pdf.setFontSize(8);
      pdf.text(
        "All amounts are in South African Rand (ZAR)",
        pageWidth / 2,
        footerY + 12,
        { align: "center" }
      );

      pdf.save(`${invoiceNumber}.pdf`);
      toast.success(`Styled invoice ${invoiceNumber} downloaded!`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    const originalContents = document.body.innerHTML;

    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const handleDownloadJSON = () => {
    const invoiceData = {
      invoiceNumber,
      invoiceDate,
      currency: "ZAR",
      company: companyData,
      items,
      vatRate,
      discount,
      subtotal,
      vatAmount,
      total,
    };

    const blob = new Blob([JSON.stringify(invoiceData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("JSON file downloaded successfully!");
  };

  return (
    <div className="invoice-preview-section">
      <div className="preview-header">
        <h2>📋 Invoice Preview</h2>
        <div className="preview-actions">
          <button
            className="btn btn-secondary"
            onClick={handleDownloadJSON}
            disabled={!isValid}
          >
            📥 JSON
          </button>
          <button
            className="btn btn-secondary"
            onClick={handlePrint}
            disabled={!isValid}
          >
            🖨️ Print
          </button>
          <button
            className="btn btn-pdf"
            onClick={handleDownloadPDF}
            disabled={!isValid || isGeneratingPDF}
          >
            {isGeneratingPDF ? (
              <>
                <span className="spinner"></span>
                Generating...
              </>
            ) : (
              "📄 Download PDF"
            )}
          </button>
          <button
            className="btn btn-primary"
            onClick={handleDownloadPDFStyled}
            disabled={!isValid || isGeneratingPDF}
          >
            {isGeneratingPDF ? (
              <>
                <span className="spinner"></span>
                Generating...
              </>
            ) : (
              "📄 PDF (Styled)"
            )}
          </button>
        </div>
      </div>

      {!isValid ? (
        <div className="preview-placeholder">
          <div className="placeholder-icon">📝</div>
          <h3>Invoice Preview</h3>
          <p>
            Fill in company details, customer info, and add at least one item to
            preview your invoice.
          </p>
          <ul className="checklist">
            <li className={companyData.companyName ? "checked" : ""}>
              {companyData.companyName ? "✅" : "⬜"} Company name
            </li>
            <li className={companyData.customerName ? "checked" : ""}>
              {companyData.customerName ? "✅" : "⬜"} Customer name
            </li>
            <li className={items.length > 0 ? "checked" : ""}>
              {items.length > 0 ? "✅" : "⬜"} At least one item
            </li>
          </ul>
        </div>
      ) : (
        <div className="invoice-preview" ref={printRef}>
          <div className="invoice-document">
            {/* Invoice Header */}
            <div className="invoice-header">
              <div className="company-details">
                <h1>{companyData.companyName}</h1>
                {companyData.companyAddress && (
                  <p>{companyData.companyAddress}</p>
                )}
                {companyData.companyEmail && (
                  <p>✉️ {companyData.companyEmail}</p>
                )}
                {companyData.companyPhone && (
                  <p>📞 {companyData.companyPhone}</p>
                )}
              </div>
              <div className="invoice-info">
                <h2>TAX INVOICE</h2>
                <p>
                  <strong>Invoice #:</strong> {invoiceNumber}
                </p>
                <p>
                  <strong>Date:</strong> {invoiceDate}
                </p>
              </div>
            </div>

            {/* Bill To */}
            <div className="bill-to">
              <h3>Bill To:</h3>
              <p className="customer-name">{companyData.customerName}</p>
              {companyData.customerEmail && <p>{companyData.customerEmail}</p>}
            </div>

            {/* Items Table */}
            <table className="invoice-items">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{item.name}</strong>
                      {item.description && <br />}
                      {item.description && (
                        <span className="item-desc">{item.description}</span>
                      )}
                    </td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>{formatCurrency(item.quantity * item.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="invoice-totals">
              <div className="totals-row">
                <span>Subtotal (excl. VAT):</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="totals-row">
                <span>VAT ({vatRate}%):</span>
                <span>{formatCurrency(vatAmount)}</span>
              </div>
              {discount > 0 && (
                <div className="totals-row discount">
                  <span>Discount:</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="totals-row grand-total">
                <span>TOTAL (incl. VAT):</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="invoice-footer">
              <p>Thank you for your business!</p>
              <p className="terms">
                Payment is due within 30 days. Please include the invoice number
                on your payment.
              </p>
              <p className="currency-note">
                All amounts are in South African Rand (ZAR)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvoicePreview;
