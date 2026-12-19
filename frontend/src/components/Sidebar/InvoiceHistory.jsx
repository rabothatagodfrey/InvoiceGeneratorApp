import React, { useEffect, useState } from "react";
import { useInvoices } from "../../context/InvoiceContext";
import { useToast } from "../../context/ToastContext";
import { useModal } from "../../context/ModalContext";
import { formatCurrency } from "../../utils/calculations";
import { TYPE_NAMES, getAmountDue, getType } from "../../utils/documents";
import Choice from "../Choice";
import Icon from "../Icon";
import "./InvoiceHistory.css";

const LIST_NAMES = { quote: "Quotations", invoice: "Invoices" };

const STATUS_LABELS = {
  quote: {
    draft: "Draft",
    waiting: "Waiting for approval",
    deposit: "Pending deposit",
    balance: "Pending remaining amount",
    approved: "Approved",
    paid: "Paid",
    declined: "Declined",
  },
  invoice: { draft: "Draft", sent: "Sent", paid: "Paid", overdue: "Overdue" },
};

// Short enough to sit side by side
const FILTER_LABELS = {
  waiting: "Waiting",
  deposit: "Deposit",
  balance: "Remaining",
};

const STATUS_MESSAGES = {
  draft: "moved back to draft",
  sent: "marked as sent",
  paid: "marked as paid",
  overdue: "marked as overdue",
  waiting: "is waiting for approval",
  deposit: "approved, now waiting for the deposit",
  balance: "deposit paid, now waiting for the remaining amount",
  approved: "approved",
  declined: "marked as declined",
};

const countDays = (days) => `${days} day${days === 1 ? "" : "s"}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// The one date that matters most for an invoice in this state.
const DateNote = ({ invoice }) => {
  const { getTimeElapsed, calculateDaysUntilDue } = useInvoices();

  if (invoice.status === "draft")
    return <>Saved {getTimeElapsed(invoice.updatedAt)?.toLowerCase()}</>;
  if (invoice.status === "waiting")
    return <>Sent {formatDate(invoice.sentAt)}</>;
  if (invoice.status === "deposit")
    return <>Deposit of {formatCurrency(invoice.depositAmount)}</>;
  if (invoice.status === "balance")
    return (
      <>
        {formatCurrency(
          getAmountDue({
            total: invoice.total,
            depositPaid: invoice.depositAmount,
          }),
        )}{" "}
        left to pay
      </>
    );
  if (invoice.status === "approved")
    return <>Approved {formatDate(invoice.approvedAt)}</>;
  if (invoice.status === "declined")
    return <>Declined {formatDate(invoice.declinedAt)}</>;
  if (invoice.status === "paid") return <>Paid {formatDate(invoice.paidAt)}</>;
  if (invoice.daysOverdue > 0)
    return (
      <span className="is-late">{countDays(invoice.daysOverdue)} late</span>
    );

  const daysLeft = calculateDaysUntilDue(invoice.dueDate);
  return (
    <>
      Due {formatDate(invoice.dueDate)}
      {daysLeft > 0 && daysLeft <= 7 && `, ${countDays(daysLeft)} left`}
    </>
  );
};

// The one button that moves a quotation forward.
const NextStep = ({ quote, onStatusChange, onLoadInvoice }) => {
  const { invoices, createInvoiceFromQuote } = useInvoices();
  const toast = useToast();

  const createdInvoice = invoices.find(
    (invoice) => invoice.invoiceNumber === quote.createdInvoiceNumber,
  );

  const handleCreate = () => {
    const result = createInvoiceFromQuote(quote.invoiceNumber);
    if (result.success) {
      toast.success(`${result.invoice.invoiceNumber} created as a draft`);
      onLoadInvoice(result.invoice);
    } else {
      toast.error(result.error);
    }
  };

  const invoiceStep = createdInvoice
    ? ["Open its invoice", () => onLoadInvoice(createdInvoice)]
    : ["Create invoice", handleCreate];

  const steps = {
    waiting: [
      "Customer approved",
      () => onStatusChange(quote.deposit ? "deposit" : "approved"),
    ],
    deposit: ["Deposit received", () => onStatusChange("balance")],
    balance: invoiceStep,
    approved: invoiceStep,
    paid: invoiceStep,
  };
  if (!steps[quote.status]) return null;

  const [label, handleClick] = steps[quote.status];
  return (
    <button
      type="button"
      className="pill is-main history-next"
      onClick={handleClick}
    >
      {label}
    </button>
  );
};

const InvoiceCard = ({ invoice, isOpen, onLoadInvoice }) => {
  const {
    deleteInvoice,
    updateStatus,
    updateDueDate,
    getAllowedStatusTransitions,
  } = useInvoices();
  const toast = useToast();
  const modal = useModal();
  // The date being picked, or null while the picker is closed.
  const [newDueDate, setNewDueDate] = useState(null);

  const { invoiceNumber, status } = invoice;
  const type = getType(invoice);
  const typeName = TYPE_NAMES[type].toLowerCase();
  const customer = invoice.companyData?.customerName || "Unknown customer";

  const changeStatus = (newStatus) => {
    const result = updateStatus(invoiceNumber, newStatus);
    if (result.success)
      toast.success(`${invoiceNumber} ${STATUS_MESSAGES[newStatus]}`);
    else toast.error(result.error);
  };

  const handleStatusChange = (newStatus) => {
    if (newStatus === "paid") {
      modal.confirm(
        `This records today as the day ${customer} paid ${invoiceNumber}.`,
        () => changeStatus("paid"),
        {
          title: "Mark as paid?",
          confirmText: "Mark as paid",
          type: "success",
        },
      );
    } else if (status === "deposit" && newStatus === "balance") {
      modal.confirm(
        `This records today as the day ${customer} paid the deposit of ${formatCurrency(invoice.depositAmount)}.`,
        () => changeStatus("balance"),
        { title: "Deposit received?", confirmText: "Yes, received" },
      );
    } else if (status === "paid") {
      modal.warning(
        "This clears the payment date. Only do it to correct a mistake.",
        () => changeStatus(newStatus),
        { title: "Move back to draft?", confirmText: "Move to draft" },
      );
    } else {
      changeStatus(newStatus);
    }
  };

  const handleDueDateSave = (event) => {
    event.preventDefault();
    const result = updateDueDate(
      invoiceNumber,
      new Date(newDueDate).toISOString(),
    );
    if (result.success) toast.success("Due date changed");
    else toast.error("Could not change the due date");
    setNewDueDate(null);
  };

  const handleDelete = () =>
    modal.danger(
      `${invoiceNumber} for ${customer} will be gone for good.`,
      () => {
        const result = deleteInvoice(invoiceNumber);
        if (result.success) toast.success(`${invoiceNumber} deleted`);
        else toast.error(`Could not delete the ${typeName}`);
      },
      { title: `Delete this ${typeName}?`, confirmText: "Delete" },
    );

  return (
    <li className={`history-card ${isOpen ? "is-open" : ""}`}>
      <div className="history-row">
        <strong>{customer}</strong>
        <span className="history-total">
          {formatCurrency(getAmountDue(invoice))}
        </span>
      </div>
      <div className="history-row is-wrapping">
        <small>
          {invoiceNumber}
          <br />
          <DateNote invoice={invoice} />
        </small>
        <select
          className={`history-status is-${status}`}
          aria-label={`Status of ${invoiceNumber}`}
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
        >
          {[status, ...getAllowedStatusTransitions(invoice)].map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[type][option]}
            </option>
          ))}
        </select>
      </div>

      {type === "quote" && (
        <NextStep
          quote={invoice}
          onStatusChange={handleStatusChange}
          onLoadInvoice={onLoadInvoice}
        />
      )}

      <div className="history-actions">
        <button
          type="button"
          className="pill"
          onClick={() => onLoadInvoice(invoice)}
        >
          Open
        </button>
        {(status === "sent" || status === "overdue") && (
          <button
            type="button"
            className="icon-button"
            aria-label={`Change the due date of ${invoiceNumber}`}
            aria-expanded={newDueDate !== null}
            onClick={() =>
              setNewDueDate(
                newDueDate === null
                  ? (invoice.dueDate || "").split("T")[0]
                  : null,
              )
            }
          >
            <Icon name="calendar" />
          </button>
        )}
        <button
          type="button"
          className="icon-button is-danger"
          aria-label={`Delete ${invoiceNumber}`}
          onClick={handleDelete}
        >
          <Icon name="trash" />
        </button>
      </div>

      {newDueDate !== null && (
        <form className="history-due" onSubmit={handleDueDateSave}>
          <input
            type="date"
            required
            aria-label="New due date"
            min={new Date().toISOString().split("T")[0]}
            value={newDueDate}
            onChange={(event) => setNewDueDate(event.target.value)}
          />
          <button className="pill is-main">Save</button>
        </form>
      )}
    </li>
  );
};

const InvoiceHistory = ({
  type,
  onChangeType,
  openInvoiceNumber,
  onLoadInvoice,
  onClose,
}) => {
  const {
    invoices: allInvoices,
    getFilteredInvoices,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    exportInvoices,
  } = useInvoices();

  // A status of one list means nothing in the other.
  useEffect(() => setFilter("all"), [type, setFilter]);

  const labels = STATUS_LABELS[type];
  const listName = LIST_NAMES[type];
  const invoices = allInvoices.filter((invoice) => getType(invoice) === type);
  const shown = getFilteredInvoices(type);
  const countOf = (status) =>
    invoices.filter((invoice) => invoice.status === status).length;

  const moneyToCome =
    type === "quote"
      ? invoices
          .filter(({ status }) => status === "deposit")
          .reduce((sum, { depositAmount }) => sum + depositAmount, 0)
      : invoices
          .filter(({ status }) => status === "sent" || status === "overdue")
          .reduce((sum, invoice) => sum + getAmountDue(invoice), 0);

  const getEmptyMessage = () => {
    if (searchQuery) return "Nothing matches your search.";
    if (filter !== "all") return `No ${listName.toLowerCase()} here.`;
    return `${listName} you save will show here.`;
  };

  return (
    <>
      <div className="history-backdrop" onClick={onClose} />
      <aside className="history" aria-label="Your quotations and invoices">
        <div className="history-row">
          <Choice
            label="Which list to show"
            options={LIST_NAMES}
            value={type}
            onChange={onChangeType}
          />
          <button
            type="button"
            className="icon-button"
            aria-label="Hide this list"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        {moneyToCome > 0 && (
          <p className="history-unpaid">
            {type === "quote" ? "Deposits to come" : "Still owed to you"}
            <strong>{formatCurrency(moneyToCome)}</strong>
          </p>
        )}

        <div className="history-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label={`Search ${listName.toLowerCase()}`}
            placeholder="Search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

        <div className="history-filters" role="group" aria-label="Show">
          {["all", ...Object.keys(labels)].map((key) => {
            const count = key === "all" ? invoices.length : countOf(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {FILTER_LABELS[key] || labels[key] || "All"}
                {count > 0 && <span> {count}</span>}
              </button>
            );
          })}
        </div>

        {shown.length === 0 ? (
          <p className="history-empty">{getEmptyMessage()}</p>
        ) : (
          <ul>
            {shown.map((invoice) => (
              <InvoiceCard
                key={invoice.invoiceNumber}
                invoice={invoice}
                isOpen={invoice.invoiceNumber === openInvoiceNumber}
                onLoadInvoice={onLoadInvoice}
              />
            ))}
          </ul>
        )}

        {allInvoices.length > 0 && (
          <button
            type="button"
            className="pill is-quiet"
            onClick={exportInvoices}
          >
            <Icon name="download" /> Back up everything
          </button>
        )}
      </aside>
    </>
  );
};

export default InvoiceHistory;
