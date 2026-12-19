import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import * as documentsApi from "../services/documents";

const InvoiceContext = createContext(null);

export const useInvoices = () => {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error("useInvoices must be used within an InvoiceProvider");
  }
  return context;
};

// The quotations and invoices of the signed-in account. Changes throw an Error
// whose message can be shown when they fail.
export const InvoiceProvider = ({ children }) => {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [browserDocuments, setBrowserDocuments] = useState(
    documentsApi.getBrowserDocuments,
  );

  const loadInvoices = useCallback(async () => {
    try {
      setInvoices(await documentsApi.getDocuments());
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Also on coming back to the page, in case a colleague changed something.
  useEffect(() => {
    loadInvoices();
    const handleReturn = () => {
      if (document.visibilityState === "visible") loadInvoices();
    };
    document.addEventListener("visibilitychange", handleReturn);
    return () => document.removeEventListener("visibilitychange", handleReturn);
  }, [loadInvoices]);

  // One change can affect several documents, so the whole list is read again.
  const thenReload =
    (change) =>
    async (...args) => {
      const result = await change(...args);
      await loadInvoices();
      return result;
    };

  const deleteInvoice = async (number) => {
    await documentsApi.deleteDocument(number);
    if (currentInvoice?.invoiceNumber === number) setCurrentInvoice(null);
  };

  const moveBrowserDocuments = async () => {
    const count = await documentsApi.moveBrowserDocuments();
    setBrowserDocuments(documentsApi.getBrowserDocuments());
    return count;
  };

  const value = {
    invoices,
    isLoading,
    loadError,
    loadInvoices,
    createInvoice: thenReload(documentsApi.createDocument),
    updateInvoice: thenReload(documentsApi.updateDocument),
    updateStatus: thenReload(documentsApi.changeStatus),
    updateDueDate: thenReload(documentsApi.changeDueDate),
    createInvoiceFromQuote: thenReload(documentsApi.createInvoiceFromQuote),
    deleteInvoice: thenReload(deleteInvoice),
    browserDocuments,
    moveBrowserDocuments: thenReload(moveBrowserDocuments),
    currentInvoice,
    loadInvoiceForEdit: setCurrentInvoice,
    clearCurrentInvoice: () => setCurrentInvoice(null),
  };

  return (
    <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>
  );
};

export default InvoiceContext;
