// src/App.js
import { useState, useMemo, useEffect, useRef } from "react";
import "./App.css";
import CompanyInfo from "./components/CompanyInfo";
import ItemForm from "./components/ItemForm";
import ItemList from "./components/ItemList";
import InvoiceSummary from "./components/InvoiceSummary";
import InvoicePreview from "./components/InvoicePreview";
import InvoiceHistory from "./components/Sidebar/InvoiceHistory";
import APIDemo from "./components/APIDemo";
import {
  generateInvoiceNumber,
  DEFAULT_VAT_RATE,
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
} from "./utils/calculations";
import { useToast } from "./context/ToastContext";
import { useModal } from "./context/ModalContext";
import { useInvoices } from "./context/InvoiceContext";

function App() {
  const toast = useToast();
  const modal = useModal();
  const {
    saveInvoice,
    currentInvoice,
    clearCurrentInvoice,
    loadInvoiceForEdit,
  } = useInvoices();

  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Track which invoice we've already loaded to prevent infinite loops
  const loadedInvoiceRef = useRef(null);

  // Invoice state
  const [companyData, setCompanyData] = useState({
    companyName: "",
    companyEmail: "",
    companyPhone: "",
    companyAddress: "",
    customerName: "",
    customerEmail: "",
  });

  const [items, setItems] = useState([]);
  const [vatRate, setVatRate] = useState(DEFAULT_VAT_RATE);
  const [discount, setDiscount] = useState(0);
  const [invoiceNumber, setInvoiceNumber] = useState(generateInvoiceNumber());
  const [isEditMode, setIsEditMode] = useState(false);

  const invoiceDate = useMemo(
    () =>
      new Date().toLocaleDateString("en-ZA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    []
  );

  // Load invoice for editing - FIXED to prevent infinite loop
  useEffect(() => {
    if (
      currentInvoice &&
      currentInvoice.invoiceNumber !== loadedInvoiceRef.current
    ) {
      // Mark this invoice as loaded
      loadedInvoiceRef.current = currentInvoice.invoiceNumber;

      setCompanyData(
        currentInvoice.companyData || {
          companyName: "",
          companyEmail: "",
          companyPhone: "",
          companyAddress: "",
          customerName: "",
          customerEmail: "",
        }
      );
      setItems(currentInvoice.items || []);
      setVatRate(currentInvoice.vatRate || DEFAULT_VAT_RATE);
      setDiscount(currentInvoice.discount || 0);
      setInvoiceNumber(currentInvoice.invoiceNumber);
      setIsEditMode(true);

      // Show toast only once
      toast.info(`Editing invoice ${currentInvoice.invoiceNumber}`);
    } else if (!currentInvoice) {
      // Reset the ref when there's no current invoice
      loadedInvoiceRef.current = null;
    }
  }, [currentInvoice]); // Removed toast from dependencies

  const handleAddItem = (newItem) => {
    setItems((prev) => [...prev, newItem]);
    toast.success(`"${newItem.name}" added to invoice`);
  };

  const handleRemoveItem = (itemId) => {
    const item = items.find((i) => i.id === itemId);
    modal.danger(
      `Are you sure you want to remove "${item?.name}" from the invoice?`,
      () => {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        toast.info("Item removed from invoice");
      },
      {
        title: "Remove Item",
        confirmText: "Remove",
      }
    );
  };

  const handleUpdateItem = (itemId, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSaveInvoice = (status = "draft") => {
    // Validation
    if (!companyData.companyName) {
      toast.error("Please enter company name");
      return;
    }
    if (!companyData.customerName) {
      toast.error("Please enter customer name");
      return;
    }
    if (items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    const subtotal = calculateSubtotal(items);
    const vatAmount = calculateVAT(subtotal, vatRate);
    const total = calculateTotal(subtotal, vatAmount, discount);

    const invoiceData = {
      invoiceNumber,
      invoiceDate,
      companyData,
      items,
      vatRate,
      discount,
      subtotal,
      vatAmount,
      total,
      status,
    };

    const result = saveInvoice(invoiceData);

    if (result.success) {
      toast.success(`Invoice ${invoiceNumber} saved successfully!`);
      if (!isEditMode) {
        handleReset(false); // Reset without confirmation
      }
    } else {
      toast.error("Failed to save invoice");
    }
  };

  const handleLoadInvoice = (invoice) => {
    // Check if we're loading a different invoice
    if (invoice.invoiceNumber === loadedInvoiceRef.current) {
      toast.info("This invoice is already loaded");
      return;
    }

    if (items.length > 0 || companyData.companyName) {
      modal.warning(
        "Loading this invoice will replace your current work. Do you want to continue?",
        () => {
          loadInvoiceForEdit(invoice.invoiceNumber);
        },
        {
          title: "Load Invoice",
          confirmText: "Yes, Load It",
        }
      );
    } else {
      loadInvoiceForEdit(invoice.invoiceNumber);
    }
  };

  const handleReset = (showConfirm = true) => {
    const doReset = () => {
      setCompanyData({
        companyName: "",
        companyEmail: "",
        companyPhone: "",
        companyAddress: "",
        customerName: "",
        customerEmail: "",
      });
      setItems([]);
      setDiscount(0);
      setInvoiceNumber(generateInvoiceNumber());
      setIsEditMode(false);
      loadedInvoiceRef.current = null; // Reset the loaded invoice ref
      clearCurrentInvoice();
      if (showConfirm) {
        toast.success("Started new invoice");
      }
    };

    if (showConfirm && (items.length > 0 || companyData.companyName)) {
      modal.warning(
        "This will clear all current invoice data. Do you want to continue?",
        doReset,
        {
          title: "New Invoice",
          confirmText: "Yes, Start New",
        }
      );
    } else {
      doReset();
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <InvoiceHistory
        onLoadInvoice={handleLoadInvoice}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div className="app-content">
        <div className="App">
          <header className="app-header">
            <div className="header-content">
              <div className="header-left">
                <h1>📄 Invoice Generator</h1>
                <p>Create professional tax invoices in seconds</p>
              </div>
              <div className="header-actions">
                {isEditMode && (
                  <span className="edit-badge">
                    ✏️ Editing: {invoiceNumber}
                  </span>
                )}
                <button
                  className="header-btn btn-secondary"
                  onClick={() => handleReset(true)}
                >
                  🔄 New Invoice
                </button>
                <button
                  className="header-btn btn-save"
                  onClick={() => handleSaveInvoice("draft")}
                >
                  💾 Save Draft
                </button>
                <button
                  className="header-btn btn-primary"
                  onClick={() => handleSaveInvoice("sent")}
                >
                  📤 Save & Send
                </button>
              </div>
            </div>
          </header>

          <main className="app-main">
            <div className="invoice-meta">
              <span>
                <strong>Invoice #:</strong> {invoiceNumber}
              </span>
              <span>
                <strong>Date:</strong> {invoiceDate}
              </span>
              <span className="currency-badge">🇿🇦 ZAR</span>
            </div>

            <CompanyInfo
              companyData={companyData}
              setCompanyData={setCompanyData}
            />

            <section className="items-section">
              <h2>📦 Invoice Items</h2>
              <ItemForm onAddItem={handleAddItem} />
              <ItemList
                items={items}
                onRemoveItem={handleRemoveItem}
                onUpdateItem={handleUpdateItem}
              />
            </section>

            <InvoiceSummary
              items={items}
              vatRate={vatRate}
              setVatRate={setVatRate}
              discount={discount}
              setDiscount={setDiscount}
            />

            <InvoicePreview
              companyData={companyData}
              items={items}
              vatRate={vatRate}
              discount={discount}
              invoiceNumber={invoiceNumber}
              invoiceDate={invoiceDate}
            />

            <APIDemo />
          </main>

          <footer className="app-footer">
            <p>Built with ❤️ by Godfrey | Ready for API Integration</p>
            <p className="footer-note">Current South African VAT (15%)</p>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
