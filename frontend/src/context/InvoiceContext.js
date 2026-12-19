// src/context/InvoiceContext.js
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import * as invoiceStorage from "../services/invoiceStorage";
import { getType } from "../utils/documents";

const InvoiceContext = createContext(null);

export const useInvoices = () => {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error("useInvoices must be used within an InvoiceProvider");
  }
  return context;
};

export const InvoiceProvider = ({ children }) => {
  const [invoices, setInvoices] = useState([]);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Load invoices on mount and check for overdue
  useEffect(() => {
    loadInvoices();

    // Check for overdue invoices every minute
    const interval = setInterval(() => {
      const updated = invoiceStorage.checkAndUpdateOverdueInvoices();
      setInvoices(updated);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const loadInvoices = useCallback(() => {
    setIsLoading(true);
    try {
      // This also checks and updates overdue status
      const data = invoiceStorage.checkAndUpdateOverdueInvoices();
      setInvoices(data);
    } catch (error) {
      console.error("Error loading invoices:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveInvoice = useCallback(
    (invoiceData) => {
      const result = invoiceStorage.saveInvoice(invoiceData);
      if (result.success) {
        loadInvoices();
      }
      return result;
    },
    [loadInvoices]
  );

  const updateInvoice = useCallback(
    (invoiceNumber, updates) => {
      const result = invoiceStorage.updateInvoice(invoiceNumber, updates);
      if (result.success) {
        loadInvoices();
      }
      return result;
    },
    [loadInvoices]
  );

  const deleteInvoice = useCallback(
    (invoiceNumber) => {
      const result = invoiceStorage.deleteInvoice(invoiceNumber);
      if (result.success) {
        loadInvoices();
        if (currentInvoice?.invoiceNumber === invoiceNumber) {
          setCurrentInvoice(null);
        }
      }
      return result;
    },
    [loadInvoices, currentInvoice]
  );

  const updateStatus = useCallback(
    (invoiceNumber, status) => {
      const result = invoiceStorage.updateInvoiceStatus(invoiceNumber, status);
      if (result.success) {
        loadInvoices();
      }
      return result;
    },
    [loadInvoices]
  );

  const updateDueDate = useCallback(
    (invoiceNumber, dueDate) => {
      const result = invoiceStorage.updateDueDate(invoiceNumber, dueDate);
      if (result.success) {
        loadInvoices();
      }
      return result;
    },
    [loadInvoices]
  );

  const loadInvoiceForEdit = useCallback((invoiceNumber) => {
    const invoice = invoiceStorage.getInvoiceById(invoiceNumber);
    setCurrentInvoice(invoice);
    return invoice;
  }, []);

  const clearCurrentInvoice = useCallback(() => {
    setCurrentInvoice(null);
  }, []);

  const createInvoiceFromQuote = useCallback(
    (quoteNumber) => {
      const result = invoiceStorage.createInvoiceFromQuote(quoteNumber);
      if (result.success) {
        loadInvoices();
      }
      return result;
    },
    [loadInvoices]
  );

  const getFilteredInvoices = useCallback((type) => {
    let filtered = invoices.filter((inv) => getType(inv) === type);

    // Apply status filter
    if (filter !== "all") {
      filtered = filtered.filter((inv) => inv.status === filter);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.invoiceNumber?.toLowerCase().includes(query) ||
          inv.companyData?.companyName?.toLowerCase().includes(query) ||
          inv.companyData?.customerName?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [invoices, filter, searchQuery]);

  const getStats = useCallback(() => {
    return invoiceStorage.getInvoiceStats();
  }, []);

  const value = {
    invoices,
    currentInvoice,
    isLoading,
    filter,
    searchQuery,
    setFilter,
    setSearchQuery,
    saveInvoice,
    updateInvoice,
    deleteInvoice,
    updateStatus,
    updateDueDate,
    createInvoiceFromQuote,
    loadInvoiceForEdit,
    clearCurrentInvoice,
    getFilteredInvoices,
    getStats,
    loadInvoices,
    exportInvoices: invoiceStorage.exportInvoices,
    importInvoices: invoiceStorage.importInvoices,
    // Utility functions
    calculateDaysOverdue: invoiceStorage.calculateDaysOverdue,
    calculateDaysUntilDue: invoiceStorage.calculateDaysUntilDue,
    getTimeElapsed: invoiceStorage.getTimeElapsed,
    getAllowedStatusTransitions: invoiceStorage.getAllowedTransitions,
  };

  return (
    <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>
  );
};

export default InvoiceContext;
