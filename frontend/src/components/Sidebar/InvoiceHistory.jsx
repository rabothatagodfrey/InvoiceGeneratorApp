// src/components/Sidebar/InvoiceHistory.jsx
import React, { useState, useEffect, useRef } from "react";
import { useInvoices } from "../../context/InvoiceContext";
import { useToast } from "../../context/ToastContext";
import { useModal } from "../../context/ModalContext";
import { formatCurrency } from "../../utils/calculations";
import "./InvoiceHistory.css";

const StatusBadge = ({ status, daysOverdue }) => {
  const statusConfig = {
    draft: { label: "Draft", class: "status-draft" },
    sent: { label: "Sent", class: "status-sent" },
    paid: { label: "Paid", class: "status-paid" },
    overdue: { label: `Overdue`, class: "status-overdue" },
  };

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span className={`status-badge ${config.class}`}>
      {config.label}
      {status === "overdue" && daysOverdue > 0 && (
        <span className="overdue-days">({daysOverdue}d)</span>
      )}
    </span>
  );
};

const DateInfo = ({ invoice, getTimeElapsed, calculateDaysUntilDue }) => {
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-ZA", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleString("en-ZA", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const daysUntilDue = calculateDaysUntilDue(invoice.dueDate);
  const isDueSoon = daysUntilDue <= 7 && daysUntilDue > 0;

  return (
    <div className="date-info">
      {/* Created Date */}
      <div className="date-row">
        <span className="date-label">Created:</span>
        <span className="date-value">{getTimeElapsed(invoice.createdAt)}</span>
      </div>

      {/* Sent Date */}
      {invoice.sentAt && (
        <div className="date-row date-sent">
          <span className="date-label">📤 Sent:</span>
          <span className="date-value">{formatDateTime(invoice.sentAt)}</span>
        </div>
      )}

      {/* Due Date */}
      {invoice.status !== "paid" &&
        invoice.status !== "draft" &&
        invoice.dueDate && (
          <div
            className={`date-row date-due ${isDueSoon ? "due-soon" : ""} ${
              invoice.status === "overdue" ? "is-overdue" : ""
            }`}
          >
            <span className="date-label">📅 Due:</span>
            <span className="date-value">
              {formatDate(invoice.dueDate)}
              {isDueSoon && invoice.status !== "overdue" && (
                <span className="due-warning">({daysUntilDue}d left)</span>
              )}
            </span>
          </div>
        )}

      {/* Overdue Info */}
      {invoice.status === "overdue" && invoice.daysOverdue > 0 && (
        <div className="date-row date-overdue">
          <span className="date-label">⚠️ Overdue:</span>
          <span className="date-value overdue-text">
            {invoice.daysOverdue} day{invoice.daysOverdue !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Paid Date */}
      {invoice.paidAt && (
        <div className="date-row date-paid">
          <span className="date-label">✅ Paid:</span>
          <span className="date-value paid-text">
            {formatDateTime(invoice.paidAt)}
          </span>
        </div>
      )}
    </div>
  );
};

const StatusDropdown = ({
  invoice,
  onStatusChange,
  onClose,
  getAllowedStatusTransitions,
  isValidStatusTransition,
}) => {
  const allStatuses = ["draft", "sent", "paid", "overdue"];
  const allowedTransitions = getAllowedStatusTransitions(invoice.status);

  const getStatusMessage = (status) => {
    if (invoice.status === status) {
      return "Current status";
    }

    const validation = isValidStatusTransition(invoice.status, status);
    if (!validation.valid) {
      return validation.reason;
    }

    return null;
  };

  return (
    <div className="status-dropdown">
      <div className="dropdown-header">Change Status</div>

      {/* Current status indicator for paid invoices */}
      {invoice.status === "paid" && (
        <div className="status-notice">
          <span className="notice-icon">🔒</span>
          <span className="notice-text">
            Paid invoices can only be reverted to draft for corrections
          </span>
        </div>
      )}

      {allStatuses.map((status) => {
        const isCurrent = invoice.status === status;
        const isAllowed = allowedTransitions.includes(status);
        const isDisabled = !isAllowed && !isCurrent;
        const message = getStatusMessage(status);

        return (
          <button
            key={status}
            className={`status-option ${isCurrent ? "current" : ""} ${
              isDisabled ? "disabled" : ""
            }`}
            onClick={() => {
              if (!isDisabled && !isCurrent) {
                onStatusChange(invoice.invoiceNumber, status, invoice.status);
              }
            }}
            disabled={isDisabled || isCurrent}
            title={message || ""}
          >
            <div className="status-option-content">
              <StatusBadge status={status} />
              {isCurrent && (
                <span className="current-indicator">✓ Current</span>
              )}
            </div>
            {isDisabled && (
              <span className="disabled-icon" title={message}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

const InvoiceHistory = ({ onLoadInvoice, isCollapsed, onToggleCollapse }) => {
  const {
    getFilteredInvoices,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    deleteInvoice,
    updateStatus,
    updateDueDate,
    getStats,
    isLoading,
    exportInvoices,
    calculateDaysUntilDue,
    getTimeElapsed,
    isValidStatusTransition,
    getAllowedStatusTransitions,
  } = useInvoices();

  const toast = useToast();
  const modal = useModal();

  const [showStatusMenu, setShowStatusMenu] = useState(null);
  const [showDueDatePicker, setShowDueDatePicker] = useState(null);
  const [newDueDate, setNewDueDate] = useState("");
  const statusMenuRef = useRef(null);
  const dueDateRef = useRef(null);

  const invoices = getFilteredInvoices();
  const stats = getStats();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        statusMenuRef.current &&
        !statusMenuRef.current.contains(event.target)
      ) {
        setShowStatusMenu(null);
      }
      if (dueDateRef.current && !dueDateRef.current.contains(event.target)) {
        setShowDueDatePicker(null);
      }
    };

    if (showStatusMenu || showDueDatePicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showStatusMenu, showDueDatePicker]);

  const handleDelete = (invoice) => {
    modal.danger(
      `Are you sure you want to delete invoice ${invoice.invoiceNumber}? This action cannot be undone.`,
      () => {
        const result = deleteInvoice(invoice.invoiceNumber);
        if (result.success) {
          toast.success("Invoice deleted successfully");
        } else {
          toast.error("Failed to delete invoice");
        }
      },
      {
        title: "Delete Invoice",
        confirmText: "Delete",
      }
    );
  };

  const handleStatusChange = (invoiceNumber, newStatus, currentStatus) => {
    // First validate the transition
    const validation = isValidStatusTransition(currentStatus, newStatus);
    if (!validation.valid) {
      toast.error(validation.reason);
      setShowStatusMenu(null);
      return;
    }

    // Confirmation for marking as paid
    if (newStatus === "paid") {
      modal.confirm(
        "Mark this invoice as paid? This will record the payment date and finalize the invoice.",
        () => {
          performStatusChange(invoiceNumber, newStatus);
        },
        {
          title: "Confirm Payment",
          confirmText: "Yes, Mark Paid",
          type: "success",
        }
      );
    }
    // Warning when reverting paid invoice to draft
    else if (currentStatus === "paid" && newStatus === "draft") {
      modal.warning(
        "Reverting a paid invoice to draft will clear the payment date. This should only be done for corrections. Continue?",
        () => {
          performStatusChange(invoiceNumber, newStatus);
        },
        {
          title: "Revert to Draft",
          confirmText: "Yes, Revert",
        }
      );
    } else {
      performStatusChange(invoiceNumber, newStatus);
    }
  };

  const performStatusChange = (invoiceNumber, newStatus) => {
    const result = updateStatus(invoiceNumber, newStatus);
    if (result.success) {
      const messages = {
        draft: "Invoice reverted to draft",
        sent: "Invoice marked as sent",
        paid: "Invoice marked as paid ✓",
        overdue: "Invoice marked as overdue",
      };
      toast.success(messages[newStatus] || "Status updated");
    } else {
      toast.error(result.error || "Failed to update status");
    }
    setShowStatusMenu(null);
  };

  const handleDueDateChange = (invoiceNumber, currentStatus) => {
    // Don't allow due date changes for paid invoices
    if (currentStatus === "paid") {
      toast.error("Cannot change due date of a paid invoice");
      setShowDueDatePicker(null);
      return;
    }

    if (!newDueDate) {
      toast.error("Please select a due date");
      return;
    }

    const result = updateDueDate(
      invoiceNumber,
      new Date(newDueDate).toISOString()
    );
    if (result.success) {
      toast.success("Due date updated");
    } else {
      toast.error("Failed to update due date");
    }
    setShowDueDatePicker(null);
    setNewDueDate("");
  };

  const handleExport = () => {
    exportInvoices();
    toast.success("Invoices exported successfully");
  };

  const toggleStatusMenu = (invoiceNumber, event) => {
    event.stopPropagation();
    setShowStatusMenu(showStatusMenu === invoiceNumber ? null : invoiceNumber);
    setShowDueDatePicker(null);
  };

  const toggleDueDatePicker = (invoice, event) => {
    event.stopPropagation();

    // Don't allow due date changes for paid invoices
    if (invoice.status === "paid") {
      toast.info("Cannot change due date of a paid invoice");
      return;
    }

    setShowDueDatePicker(
      showDueDatePicker === invoice.invoiceNumber ? null : invoice.invoiceNumber
    );
    setShowStatusMenu(null);

    // Set current due date in picker
    if (invoice.dueDate) {
      const date = new Date(invoice.dueDate);
      setNewDueDate(date.toISOString().split("T")[0]);
    }
  };

  if (isCollapsed) {
    return (
      <div className="sidebar-collapsed">
        <button
          className="expand-btn"
          onClick={onToggleCollapse}
          title="Show Invoice History"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M9 18l6-6-6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="collapsed-stats">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Invoices</span>
        </div>
        {stats.overdue > 0 && (
          <div className="collapsed-alert">
            <span className="alert-number">{stats.overdue}</span>
            <span className="alert-label">Overdue</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <aside className="invoice-history">
      {/* Header */}
      <div className="sidebar-header">
        <div className="header-title">
          <h3>📋 Invoice History</h3>
          <button
            className="collapse-btn"
            onClick={onToggleCollapse}
            title="Collapse Sidebar"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M15 18l-6-6 6-6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Stats */}
        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-item stat-paid">
            <span className="stat-value">{stats.paid}</span>
            <span className="stat-label">Paid</span>
          </div>
          <div
            className={`stat-item stat-overdue ${
              stats.overdue > 0 ? "has-overdue" : ""
            }`}
          >
            <span className="stat-value">{stats.overdue}</span>
            <span className="stat-label">Overdue</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="search-section">
        <div className="search-input-wrapper">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search invoices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery("")}>
              ×
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {[
          { key: "all", label: "All", count: stats.total },
          { key: "draft", label: "Draft", count: stats.draft },
          { key: "sent", label: "Sent", count: stats.sent },
          { key: "paid", label: "Paid", count: stats.paid },
          { key: "overdue", label: "Overdue", count: stats.overdue },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`filter-tab ${filter === tab.key ? "active" : ""} ${
              tab.key === "overdue" && tab.count > 0 ? "has-items" : ""
            }`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
            {tab.count > 0 && <span className="tab-count">{tab.count}</span>}
          </button>
        ))}
      </div>

      {/* Invoice List */}
      <div className="invoice-list">
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner-large"></div>
            <p>Loading invoices...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📄</span>
            <h4>No invoices found</h4>
            <p>
              {searchQuery
                ? "Try a different search term"
                : filter !== "all"
                ? `No ${filter} invoices`
                : "Create your first invoice to get started"}
            </p>
          </div>
        ) : (
          invoices.map((invoice) => (
            <div
              key={invoice.invoiceNumber}
              className={`invoice-card ${
                invoice.status === "overdue" ? "card-overdue" : ""
              } ${invoice.status === "paid" ? "card-paid" : ""}`}
            >
              <div className="invoice-card-header">
                <span className="invoice-number">{invoice.invoiceNumber}</span>
                <StatusBadge
                  status={invoice.status}
                  daysOverdue={invoice.daysOverdue}
                />
              </div>

              <div className="invoice-card-body">
                <p className="customer-name">
                  {invoice.companyData?.customerName || "Unknown Customer"}
                </p>
                <p className="company-name">
                  {invoice.companyData?.companyName || "Unknown Company"}
                </p>

                {/* Date Tracking Info */}
                <DateInfo
                  invoice={invoice}
                  getTimeElapsed={getTimeElapsed}
                  calculateDaysUntilDue={calculateDaysUntilDue}
                />
              </div>

              <div className="invoice-card-footer">
                <span className="invoice-total">
                  {formatCurrency(invoice.total || 0)}
                </span>

                <div className="invoice-actions">
                  {/* Due Date Picker (only for non-paid invoices) */}
                  {invoice.status !== "paid" && invoice.status !== "draft" && (
                    <div
                      className="due-date-wrapper"
                      ref={
                        showDueDatePicker === invoice.invoiceNumber
                          ? dueDateRef
                          : null
                      }
                    >
                      <button
                        className="action-btn action-calendar"
                        onClick={(e) => toggleDueDatePicker(invoice, e)}
                        title="Change Due Date"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect
                            x="3"
                            y="4"
                            width="18"
                            height="18"
                            rx="2"
                            ry="2"
                          />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </button>

                      {showDueDatePicker === invoice.invoiceNumber && (
                        <div className="due-date-dropdown">
                          <div className="dropdown-header">Set Due Date</div>
                          <input
                            type="date"
                            value={newDueDate}
                            onChange={(e) => setNewDueDate(e.target.value)}
                            className="due-date-input"
                            min={new Date().toISOString().split("T")[0]}
                          />
                          <button
                            className="due-date-save"
                            onClick={() =>
                              handleDueDateChange(
                                invoice.invoiceNumber,
                                invoice.status
                              )
                            }
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Status Menu */}
                  <div
                    className="status-menu-wrapper"
                    ref={
                      showStatusMenu === invoice.invoiceNumber
                        ? statusMenuRef
                        : null
                    }
                  >
                    <button
                      className={`action-btn ${
                        invoice.status === "paid" ? "action-locked" : ""
                      }`}
                      onClick={(e) =>
                        toggleStatusMenu(invoice.invoiceNumber, e)
                      }
                      title={
                        invoice.status === "paid"
                          ? "Paid (Limited changes)"
                          : "Change Status"
                      }
                    >
                      {invoice.status === "paid" ? (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect
                            x="3"
                            y="11"
                            width="18"
                            height="11"
                            rx="2"
                            ry="2"
                          />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 6v6l4 2" strokeLinecap="round" />
                        </svg>
                      )}
                    </button>

                    {showStatusMenu === invoice.invoiceNumber && (
                      <StatusDropdown
                        invoice={invoice}
                        onStatusChange={handleStatusChange}
                        onClose={() => setShowStatusMenu(null)}
                        getAllowedStatusTransitions={
                          getAllowedStatusTransitions
                        }
                        isValidStatusTransition={isValidStatusTransition}
                      />
                    )}
                  </div>

                  {/* Edit Button */}
                  <button
                    className="action-btn action-edit"
                    onClick={() => onLoadInvoice(invoice)}
                    title="Edit Invoice"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button
                    className="action-btn action-delete"
                    onClick={() => handleDelete(invoice)}
                    title="Delete Invoice"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Actions */}
      <div className="sidebar-footer">
        <button
          className="footer-btn"
          onClick={handleExport}
          disabled={invoices.length === 0}
        >
          📥 Export All
        </button>
      </div>
    </aside>
  );
};

export default InvoiceHistory;
