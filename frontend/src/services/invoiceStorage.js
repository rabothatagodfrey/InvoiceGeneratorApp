// src/services/invoiceStorage.js

const STORAGE_KEY = "invoice_history";

/**
 * Get all invoices from localStorage
 */
export const getAllInvoices = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading invoices:", error);
    return [];
  }
};

/**
 * Get a single invoice by ID
 */
export const getInvoiceById = (invoiceNumber) => {
  const invoices = getAllInvoices();
  return invoices.find((inv) => inv.invoiceNumber === invoiceNumber) || null;
};

/**
 * Calculate default due date (30 days from now)
 */
export const getDefaultDueDate = () => {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);
  return dueDate.toISOString();
};

/**
 * Calculate days overdue
 */
export const calculateDaysOverdue = (dueDate) => {
  if (!dueDate) return 0;

  const due = new Date(dueDate);
  const today = new Date();

  // Reset time to compare dates only
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffTime = today - due;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
};

/**
 * Calculate days until due
 */
export const calculateDaysUntilDue = (dueDate) => {
  if (!dueDate) return 0;

  const due = new Date(dueDate);
  const today = new Date();

  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
};

/**
 * Check and update overdue status for all invoices
 */
export const checkAndUpdateOverdueInvoices = () => {
  const invoices = getAllInvoices();
  let updated = false;

  const updatedInvoices = invoices.map((invoice) => {
    // Only check sent invoices (not draft, paid, or already overdue)
    if (invoice.status === "sent" && invoice.dueDate) {
      const daysOverdue = calculateDaysOverdue(invoice.dueDate);
      if (daysOverdue > 0) {
        updated = true;
        return {
          ...invoice,
          status: "overdue",
          daysOverdue,
          overdueAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }
    }

    // Update daysOverdue for already overdue invoices
    if (invoice.status === "overdue" && invoice.dueDate) {
      const daysOverdue = calculateDaysOverdue(invoice.dueDate);
      if (daysOverdue !== invoice.daysOverdue) {
        updated = true;
        return {
          ...invoice,
          daysOverdue,
          updatedAt: new Date().toISOString(),
        };
      }
    }

    return invoice;
  });

  if (updated) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedInvoices));
  }

  return updatedInvoices;
};

/**
 * Save a new invoice
 */
export const saveInvoice = (invoice) => {
  try {
    const invoices = getAllInvoices();

    // Check if invoice already exists
    const existingIndex = invoices.findIndex(
      (inv) => inv.invoiceNumber === invoice.invoiceNumber
    );

    const now = new Date().toISOString();

    let invoiceWithMeta = {
      ...invoice,
      id: invoice.id || Date.now().toString(),
      createdAt: invoice.createdAt || now,
      updatedAt: now,
      status: invoice.status || "draft",
      // Date tracking fields
      dueDate: invoice.dueDate || getDefaultDueDate(),
      sentAt: invoice.sentAt || null,
      paidAt: invoice.paidAt || null,
      overdueAt: invoice.overdueAt || null,
      daysOverdue: 0,
    };

    // Set sentAt if status is sent
    if (invoice.status === "sent" && !invoice.sentAt) {
      invoiceWithMeta.sentAt = now;
    }

    // Set paidAt if status is paid
    if (invoice.status === "paid" && !invoice.paidAt) {
      invoiceWithMeta.paidAt = now;
    }

    if (existingIndex >= 0) {
      // Preserve original dates when updating
      const existing = invoices[existingIndex];
      invoiceWithMeta = {
        ...invoiceWithMeta,
        createdAt: existing.createdAt,
        sentAt: existing.sentAt || invoiceWithMeta.sentAt,
        paidAt: existing.paidAt || invoiceWithMeta.paidAt,
        overdueAt: existing.overdueAt || invoiceWithMeta.overdueAt,
      };
      invoices[existingIndex] = invoiceWithMeta;
    } else {
      invoices.unshift(invoiceWithMeta);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    return { success: true, invoice: invoiceWithMeta };
  } catch (error) {
    console.error("Error saving invoice:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Update an existing invoice
 */
export const updateInvoice = (invoiceNumber, updates) => {
  try {
    const invoices = getAllInvoices();
    const index = invoices.findIndex(
      (inv) => inv.invoiceNumber === invoiceNumber
    );

    if (index === -1) {
      return { success: false, error: "Invoice not found" };
    }

    invoices[index] = {
      ...invoices[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    return { success: true, invoice: invoices[index] };
  } catch (error) {
    console.error("Error updating invoice:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete an invoice
 */
export const deleteInvoice = (invoiceNumber) => {
  try {
    const invoices = getAllInvoices();
    const filtered = invoices.filter(
      (inv) => inv.invoiceNumber !== invoiceNumber
    );

    if (filtered.length === invoices.length) {
      return { success: false, error: "Invoice not found" };
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return { success: true };
  } catch (error) {
    console.error("Error deleting invoice:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Update invoice status with date tracking
 */
/**
 * Valid status transitions
 * - draft: can go to sent, paid
 * - sent: can go to draft, paid, overdue
 * - overdue: can go to draft, paid
 * - paid: can only go to draft (for corrections/refunds)
 */
export const STATUS_TRANSITIONS = {
  draft: ["sent", "paid"],
  sent: ["draft", "paid", "overdue"],
  overdue: ["draft", "paid"],
  paid: ["draft"], // Only allow reverting to draft for corrections
};

/**
 * Check if a status transition is valid
 */
export const isValidTransition = (currentStatus, newStatus) => {
  if (currentStatus === newStatus) {
    return { valid: false, reason: "Invoice is already in this status" };
  }

  const allowedTransitions = STATUS_TRANSITIONS[currentStatus] || [];

  if (!allowedTransitions.includes(newStatus)) {
    const reasons = {
      "paid-sent": "A paid invoice cannot be marked as sent",
      "paid-overdue": "A paid invoice cannot be marked as overdue",
      "paid-paid": "This invoice is already paid",
    };

    const key = `${currentStatus}-${newStatus}`;
    return {
      valid: false,
      reason:
        reasons[key] ||
        `Cannot change status from "${currentStatus}" to "${newStatus}"`,
    };
  }

  return { valid: true };
};

/**
 * Get allowed status transitions for a given status
 */
export const getAllowedTransitions = (currentStatus) => {
  return STATUS_TRANSITIONS[currentStatus] || [];
};

/**
 * Update invoice status with date tracking and transition validation
 */
export const updateInvoiceStatus = (invoiceNumber, newStatus) => {
  try {
    const invoices = getAllInvoices();
    const index = invoices.findIndex(
      (inv) => inv.invoiceNumber === invoiceNumber
    );

    if (index === -1) {
      return { success: false, error: "Invoice not found" };
    }

    const invoice = invoices[index];
    const currentStatus = invoice.status;

    // Validate transition
    const validation = isValidTransition(currentStatus, newStatus);
    if (!validation.valid) {
      return { success: false, error: validation.reason };
    }

    const now = new Date().toISOString();

    const updates = {
      status: newStatus,
      updatedAt: now,
    };

    // Track status change timestamps
    switch (newStatus) {
      case "sent":
        if (!invoice.sentAt) {
          updates.sentAt = now;
        }
        // Clear overdue tracking when re-sending
        updates.overdueAt = null;
        updates.daysOverdue = 0;
        break;

      case "paid":
        updates.paidAt = now;
        updates.daysOverdue = 0;
        break;

      case "overdue":
        if (!invoice.overdueAt) {
          updates.overdueAt = now;
        }
        updates.daysOverdue = calculateDaysOverdue(invoice.dueDate);
        break;

      case "draft":
        // Reset all tracking dates when moving back to draft
        updates.sentAt = null;
        updates.paidAt = null;
        updates.overdueAt = null;
        updates.daysOverdue = 0;
        break;

      default:
        break;
    }

    invoices[index] = {
      ...invoice,
      ...updates,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    return { success: true, invoice: invoices[index] };
  } catch (error) {
    console.error("Error updating invoice status:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Update invoice due date
 */
export const updateDueDate = (invoiceNumber, dueDate) => {
  return updateInvoice(invoiceNumber, { dueDate });
};

/**
 * Search invoices
 */
export const searchInvoices = (query) => {
  const invoices = getAllInvoices();
  const lowerQuery = query.toLowerCase();

  return invoices.filter(
    (inv) =>
      inv.invoiceNumber.toLowerCase().includes(lowerQuery) ||
      inv.company?.companyName?.toLowerCase().includes(lowerQuery) ||
      inv.customer?.customerName?.toLowerCase().includes(lowerQuery) ||
      inv.companyData?.companyName?.toLowerCase().includes(lowerQuery) ||
      inv.companyData?.customerName?.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Filter invoices by status
 */
export const filterByStatus = (status) => {
  const invoices = getAllInvoices();
  if (status === "all") return invoices;
  return invoices.filter((inv) => inv.status === status);
};

/**
 * Get invoice statistics
 */
export const getInvoiceStats = () => {
  const invoices = checkAndUpdateOverdueInvoices(); // Check for overdue first

  const stats = {
    total: invoices.length,
    draft: invoices.filter((inv) => inv.status === "draft").length,
    sent: invoices.filter((inv) => inv.status === "sent").length,
    paid: invoices.filter((inv) => inv.status === "paid").length,
    overdue: invoices.filter((inv) => inv.status === "overdue").length,
    totalAmount: invoices.reduce((sum, inv) => sum + (inv.total || 0), 0),
    paidAmount: invoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => sum + (inv.total || 0), 0),
    overdueAmount: invoices
      .filter((inv) => inv.status === "overdue")
      .reduce((sum, inv) => sum + (inv.total || 0), 0),
  };

  return stats;
};

/**
 * Get time elapsed since a date in human readable format
 */
export const getTimeElapsed = (dateString) => {
  if (!dateString) return null;

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  return `${months}mo ago`;
};

/**
 * Export all invoices as JSON
 */
export const exportInvoices = () => {
  const invoices = getAllInvoices();
  const blob = new Blob([JSON.stringify(invoices, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `invoices_backup_${new Date().toISOString().split("T")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

/**
 * Import invoices from JSON
 */
export const importInvoices = (jsonData) => {
  try {
    const imported = JSON.parse(jsonData);
    if (!Array.isArray(imported)) {
      return { success: false, error: "Invalid format: expected array" };
    }

    const existing = getAllInvoices();
    const merged = [...imported, ...existing];

    // Remove duplicates by invoiceNumber
    const unique = merged.reduce((acc, inv) => {
      if (!acc.find((i) => i.invoiceNumber === inv.invoiceNumber)) {
        acc.push(inv);
      }
      return acc;
    }, []);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    return { success: true, count: imported.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
