import React, { useState } from "react";
import { useInvoices } from "../../context/InvoiceContext";
import { useToast } from "../../context/ToastContext";
import { useModal } from "../../context/ModalContext";
import { formatCurrency } from "../../utils/calculations";
import Icon from "../Icon";
import "./InvoiceHistory.css";

const STATUS_LABELS = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
};

const STATUS_MESSAGES = {
  draft: "moved back to draft",
  sent: "marked as sent",
  paid: "marked as paid",
  overdue: "marked as overdue",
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

const InvoiceCard = ({ invoice, isOpen, onOpen }) => {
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
        else toast.error("Could not delete the invoice");
      },
      { title: "Delete this invoice?", confirmText: "Delete" },
    );

  return (
    <li className={`history-card ${isOpen ? "is-open" : ""}`}>
      <div className="history-row">
        <strong>{customer}</strong>
        <span className="history-total">
          {formatCurrency(invoice.total || 0)}
        </span>
      </div>
      <div className="history-row">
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
          {[status, ...getAllowedStatusTransitions(status)].map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="history-actions">
        <button type="button" className="pill" onClick={onOpen}>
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

const InvoiceHistory = ({ openInvoiceNumber, onLoadInvoice, onClose }) => {
  const {
    invoices,
    getFilteredInvoices,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    exportInvoices,
  } = useInvoices();

  const shown = getFilteredInvoices();
  const countOf = (status) =>
    invoices.filter((invoice) => invoice.status === status).length;
  const unpaid = invoices
    .filter(({ status }) => status === "sent" || status === "overdue")
    .reduce((sum, { total }) => sum + (total || 0), 0);

  const getEmptyMessage = () => {
    if (searchQuery) return "Nothing matches your search.";
    if (filter !== "all")
      return `No ${STATUS_LABELS[filter].toLowerCase()} invoices.`;
    return "Invoices you save will show here.";
  };

  return (
    <>
      <div className="history-backdrop" onClick={onClose} />
      <aside className="history" aria-label="Your invoices">
        <div className="history-row">
          <h2>Invoices</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Hide invoices"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        {unpaid > 0 && (
          <p className="history-unpaid">
            Still owed to you
            <strong>{formatCurrency(unpaid)}</strong>
          </p>
        )}

        <div className="history-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search invoices"
            placeholder="Search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

        <div className="history-filters" role="group" aria-label="Show">
          {["all", ...Object.keys(STATUS_LABELS)].map((key) => {
            const count = key === "all" ? invoices.length : countOf(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {STATUS_LABELS[key] || "All"}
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
                onOpen={() => onLoadInvoice(invoice)}
              />
            ))}
          </ul>
        )}

        {invoices.length > 0 && (
          <button
            type="button"
            className="pill is-quiet"
            onClick={exportInvoices}
          >
            <Icon name="download" /> Back up all invoices
          </button>
        )}
      </aside>
    </>
  );
};

export default InvoiceHistory;
