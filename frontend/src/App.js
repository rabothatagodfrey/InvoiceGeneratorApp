// src/App.js
import { useState, useMemo, useEffect, useRef } from "react";
import "./App.css";
import CompanyInfo from "./components/CompanyInfo";
import ItemForm from "./components/ItemForm";
import ItemList from "./components/ItemList";
import InvoiceSummary from "./components/InvoiceSummary";
import InvoicePreview from "./components/InvoicePreview";
import Icon from "./components/Icon";
import InvoiceHistory from "./components/Sidebar/InvoiceHistory";
import APIDemo from "./components/APIDemo";
import {
  generateInvoiceNumber,
  DEFAULT_VAT_RATE,
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  formatCurrency,
} from "./utils/calculations";
import { useToast } from "./context/ToastContext";
import { useModal } from "./context/ModalContext";
import { useInvoices } from "./context/InvoiceContext";

// Wide enough to show the invoice list and the editor side by side. App.css
// uses the same width.
const WIDE_SCREEN = "(min-width: 1100px)";

function App() {
  const toast = useToast();
  const modal = useModal();
  const {
    invoices,
    saveInvoice,
    currentInvoice,
    clearCurrentInvoice,
    loadInvoiceForEdit,
  } = useInvoices();

  const [isHistoryOpen, setIsHistoryOpen] = useState(
    () => window.matchMedia(WIDE_SCREEN).matches,
  );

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
    [],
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
        },
      );
      setItems(currentInvoice.items || []);
      // An invoice saved with 0% VAT must stay at 0%.
      setVatRate(currentInvoice.vatRate ?? DEFAULT_VAT_RATE);
      setDiscount(currentInvoice.discount || 0);
      setInvoiceNumber(currentInvoice.invoiceNumber);
      setIsEditMode(true);
      // On a small screen the list covers the editor, so get out of the way.
      if (!window.matchMedia(WIDE_SCREEN).matches) setIsHistoryOpen(false);
      window.scrollTo({ top: 0, behavior: "instant" });

      // Show toast only once
      toast.info(`Editing ${currentInvoice.invoiceNumber}`);
    } else if (!currentInvoice) {
      // Reset the ref when there's no current invoice
      loadedInvoiceRef.current = null;
    }
  }, [currentInvoice]); // Removed toast from dependencies

  const handleAddItem = (newItem) => {
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (itemId) => {
    const item = items.find((i) => i.id === itemId);
    modal.danger(
      `"${item?.name}" will be taken off this invoice.`,
      () => {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      },
      {
        title: "Remove this item?",
        confirmText: "Remove",
      },
    );
  };

  const handleUpdateItem = (itemId, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleSaveInvoice = (status = "draft") => {
    // Validation
    if (!companyData.companyName) {
      toast.error("Add your company name first");
      return;
    }
    if (!companyData.customerName) {
      toast.error("Add a customer name first");
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one item first");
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
      modal.openModal({
        title: "Saved successfully",
        message: `${invoiceNumber} for ${companyData.customerName}, ${formatCurrency(total)}, is ${
          status === "sent" ? "saved and marked as sent" : "saved as a draft"
        }. You can open it again from your invoices.`,
        confirmText: "Done",
        showCancel: false,
      });
      if (!isEditMode) {
        handleReset(false); // Reset without confirmation
      }
    } else {
      toast.error("Could not save the invoice. Please try again.");
    }
  };

  const handleLoadInvoice = (invoice) => {
    // Check if we're loading a different invoice
    if (invoice.invoiceNumber === loadedInvoiceRef.current) {
      toast.info("This invoice is already open");
      return;
    }

    if (items.length > 0 || companyData.companyName) {
      modal.warning(
        "It will replace what you have typed. Save it first if you want to keep it.",
        () => {
          loadInvoiceForEdit(invoice.invoiceNumber);
        },
        {
          title: "Open this invoice?",
          confirmText: "Open invoice",
        },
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
        toast.success("New invoice started");
      }
    };

    if (showConfirm && (items.length > 0 || companyData.companyName)) {
      modal.warning(
        "This clears what you have typed. Save it first if you want to keep it.",
        doReset,
        {
          title: "Start a new invoice?",
          confirmText: "Start new",
        },
      );
    } else {
      doReset();
    }
  };

  return (
    <div className={`workspace ${isHistoryOpen ? "has-history" : ""}`}>
      {isHistoryOpen && (
        <InvoiceHistory
          openInvoiceNumber={isEditMode ? invoiceNumber : null}
          onLoadInvoice={handleLoadInvoice}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}

      <main className="editor">
        <header className="editor-header">
          <div>
            <h1>{isEditMode ? "Edit invoice" : "New invoice"}</h1>
            <p>
              {invoiceNumber}, {invoiceDate}
            </p>
          </div>
          <div className="editor-tools">
            {!isHistoryOpen && (
              <button
                type="button"
                className="pill"
                onClick={() => setIsHistoryOpen(true)}
              >
                <Icon name="list" /> Invoices
                {invoices.length > 0 && ` (${invoices.length})`}
              </button>
            )}
            <button
              type="button"
              className="pill"
              onClick={() => handleReset(true)}
            >
              <Icon name="plus" /> New
            </button>
          </div>
          <div className="editor-save">
            <button
              type="button"
              className="pill"
              onClick={() => handleSaveInvoice("draft")}
            >
              Save draft
            </button>
            <button
              type="button"
              className="pill is-main"
              onClick={() => handleSaveInvoice("sent")}
            >
              Save as sent
            </button>
          </div>
        </header>

        <div className="editor-body">
          <div className="editor-columns">
            <div className="editor-form">
              <CompanyInfo
                companyData={companyData}
                setCompanyData={setCompanyData}
              />
              <section className="editor-card">
                <h2>Items</h2>
                <ItemList
                  items={items}
                  onRemoveItem={handleRemoveItem}
                  onUpdateItem={handleUpdateItem}
                />
                <ItemForm onAddItem={handleAddItem} />
              </section>
              <InvoiceSummary
                vatRate={vatRate}
                setVatRate={setVatRate}
                discount={discount}
                setDiscount={setDiscount}
              />
              <APIDemo />
            </div>

            <InvoicePreview
              companyData={companyData}
              items={items}
              vatRate={vatRate}
              discount={discount}
              invoiceNumber={invoiceNumber}
              invoiceDate={invoiceDate}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
