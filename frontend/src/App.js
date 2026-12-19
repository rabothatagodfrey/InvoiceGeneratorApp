// src/App.js
import { useState, useEffect, useRef } from "react";
import "./App.css";
import CompanyInfo from "./components/CompanyInfo";
import ItemForm from "./components/ItemForm";
import ItemList from "./components/ItemList";
import Choice from "./components/Choice";
import DepositForm from "./components/DepositForm";
import InvoiceSummary from "./components/InvoiceSummary";
import InvoicePreview from "./components/InvoicePreview";
import Icon from "./components/Icon";
import InvoiceHistory from "./components/Sidebar/InvoiceHistory";
import APIDemo from "./components/APIDemo";
import {
  generateInvoiceNumber,
  DEFAULT_VAT_RATE,
  formatCurrency,
} from "./utils/calculations";
import {
  TYPE_NAMES,
  calculateAmounts,
  getAmountDue,
  getDepositError,
  hasSameContent,
  withPrefix,
} from "./utils/documents";
import { formatDate } from "./utils/dates";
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
    createInvoice,
    updateInvoice,
    currentInvoice,
    clearCurrentInvoice,
    loadInvoiceForEdit,
  } = useInvoices();

  const [isHistoryOpen, setIsHistoryOpen] = useState(
    () => window.matchMedia(WIDE_SCREEN).matches,
  );

  // Which of the two lists is showing: "quote" or "invoice"
  const [listType, setListType] = useState("quote");

  const [isSaving, setIsSaving] = useState(false);

  // Track which invoice we've already loaded to prevent infinite loops
  const loadedInvoiceRef = useRef(null);

  // What the form holds
  const [type, setType] = useState("quote");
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
  const [deposit, setDeposit] = useState(null);
  const [invoiceNumber, setInvoiceNumber] = useState(() =>
    withPrefix(generateInvoiceNumber(), "quote"),
  );
  const [isEditMode, setIsEditMode] = useState(false);

  const saved =
    isEditMode && invoices.find((inv) => inv.invoiceNumber === invoiceNumber);
  const typeName = TYPE_NAMES[type].toLowerCase();

  const form = {
    companyData,
    items,
    vatRate,
    discount,
    deposit: type === "quote" ? deposit : null,
  };
  const invoice = {
    type,
    invoiceNumber,
    // A document is dated the day it was sent.
    invoiceDate: formatDate(
      (saved && (saved.sentAt || saved.paidAt)) || new Date(),
      "long",
    ),
    ...form,
    ...calculateAmounts(form),
    ...(saved?.quoteNumber && {
      quoteNumber: saved.quoteNumber,
      depositPaid: saved.depositPaid,
    }),
  };

  const hasUnsavedWork = saved
    ? !hasSameContent(form, saved)
    : items.length > 0 || Boolean(companyData.companyName);

  // Load invoice for editing - FIXED to prevent infinite loop
  useEffect(() => {
    if (
      currentInvoice &&
      currentInvoice.invoiceNumber !== loadedInvoiceRef.current
    ) {
      // Mark this invoice as loaded
      loadedInvoiceRef.current = currentInvoice.invoiceNumber;

      setType(currentInvoice.type);
      setListType(currentInvoice.type);
      setDeposit(currentInvoice.deposit);
      setCompanyData(currentInvoice.companyData);
      setItems(currentInvoice.items);
      setVatRate(currentInvoice.vatRate);
      setDiscount(currentInvoice.discount);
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
      `"${item?.name}" will be taken off this ${typeName}.`,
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

  const handleChangeType = (newType) => {
    setType(newType);
    setInvoiceNumber((number) => withPrefix(number, newType));
  };

  const findProblem = () => {
    if (!companyData.companyName) return "Add your company name first";
    if (!companyData.customerName) return "Add a customer name first";
    if (items.length === 0) return "Add at least one item first";
    return getDepositError(invoice.deposit, invoice.total);
  };

  const getSavedMessage = (status, number) => {
    const name = `${number} for ${companyData.customerName}, ${formatCurrency(getAmountDue(invoice))}`;
    if (status === "draft")
      return `${name}, is saved as a draft. You can open it again from your ${typeName}s.`;
    if (status === "sent") return `${name}, is saved and marked as sent.`;
    return `${name}, is now waiting for approval. When the customer says yes, mark it as approved in your quotations.`;
  };

  const save = async (status) => {
    setIsSaving(true);
    try {
      const document = { ...invoice, status };
      // The server picks another number if this one is taken.
      const result = saved
        ? await updateInvoice(invoiceNumber, document)
        : await createInvoice(document);

      setListType(type);
      modal.openModal({
        title: `${TYPE_NAMES[type]} saved successfully`,
        message: getSavedMessage(status, result.invoiceNumber),
        confirmText: "Done",
        showCancel: false,
      });
      if (isEditMode) setInvoiceNumber(result.invoiceNumber);
      else handleReset(false); // Reset without confirmation
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = (status) => {
    const problem = findProblem();
    if (problem) {
      toast.error(problem);
      return;
    }

    if (
      type === "quote" &&
      ["deposit", "balance", "approved", "paid"].includes(saved?.status)
    ) {
      modal.warning(
        "The customer already approved this quotation. Saving it again clears the approval, so they need to approve the new version.",
        () => save(status),
        { title: "Change an approved quotation?", confirmText: "Save anyway" },
      );
    } else if (type === "invoice" && saved?.status === "paid") {
      modal.warning(
        "This invoice is marked as paid. Saving it again clears the payment date.",
        () => save(status),
        { title: "Change a paid invoice?", confirmText: "Save anyway" },
      );
    } else {
      save(status);
    }
  };

  const handleLoadInvoice = (chosen) => {
    // Check if we're loading a different invoice
    if (chosen.invoiceNumber === loadedInvoiceRef.current) {
      toast.info(`${chosen.invoiceNumber} is already open`);
      return;
    }

    if (hasUnsavedWork) {
      modal.warning(
        "It will replace what you have typed. Save it first if you want to keep it.",
        () => {
          loadInvoiceForEdit(chosen);
        },
        {
          title: `Open ${chosen.invoiceNumber}?`,
          confirmText: "Open",
        },
      );
    } else {
      loadInvoiceForEdit(chosen);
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
      // The rate of the last one must not carry over to the next.
      setVatRate(DEFAULT_VAT_RATE);
      setDiscount(0);
      setDeposit(null);
      setInvoiceNumber(withPrefix(generateInvoiceNumber(), type));
      setIsEditMode(false);
      loadedInvoiceRef.current = null; // Reset the loaded invoice ref
      clearCurrentInvoice();
      if (showConfirm) {
        toast.success(`New ${typeName} started`);
      }
    };

    if (showConfirm && hasUnsavedWork) {
      modal.warning(
        "This clears what you have typed. Save it first if you want to keep it.",
        doReset,
        {
          title: `Start a new ${typeName}?`,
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
          type={listType}
          onChangeType={setListType}
          openInvoiceNumber={isEditMode ? invoiceNumber : null}
          onLoadInvoice={handleLoadInvoice}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}

      <main className="editor">
        <header className="editor-header">
          <div>
            <h1>
              {isEditMode ? "Edit" : "New"} {typeName}
            </h1>
            <p>
              {invoiceNumber}, {invoice.invoiceDate}
            </p>
          </div>
          <div className="editor-tools">
            {!isHistoryOpen && (
              <button
                type="button"
                className="pill"
                onClick={() => setIsHistoryOpen(true)}
              >
                <Icon name="list" /> Saved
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
              disabled={isSaving}
              onClick={() => handleSave("draft")}
            >
              Save draft
            </button>
            <button
              type="button"
              className="pill is-main"
              disabled={isSaving}
              onClick={() => handleSave(type === "quote" ? "waiting" : "sent")}
            >
              Save as sent
            </button>
          </div>
        </header>

        <div className="editor-body">
          <div className="editor-columns">
            <div className="editor-form">
              {!isEditMode && (
                <Choice
                  label="What to make"
                  options={TYPE_NAMES}
                  value={type}
                  onChange={handleChangeType}
                />
              )}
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
              {type === "quote" && (
                <DepositForm deposit={deposit} setDeposit={setDeposit} />
              )}
              <APIDemo />
            </div>

            <InvoicePreview invoice={invoice} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
