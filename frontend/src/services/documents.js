import { apiRequest } from "./api";

// Quotations and invoices in the account of whoever is signed in.

const changeDocument = async (method, path, body) => {
  const { document } = await apiRequest(method, `/documents${path}`, body);
  return document;
};

export const getDocuments = async () =>
  (await apiRequest("GET", "/documents")).documents;

export const createDocument = (document) =>
  changeDocument("POST", "", document);

export const updateDocument = (number, document) =>
  changeDocument("PUT", `/${number}`, document);

export const changeStatus = (number, status) =>
  changeDocument("PUT", `/${number}/status`, { status });

export const changeDueDate = (number, dueDate) =>
  changeDocument("PUT", `/${number}/due-date`, { dueDate });

export const createInvoiceFromQuote = (number) =>
  changeDocument("POST", `/${number}/invoice`);

export const deleteDocument = (number) =>
  apiRequest("DELETE", `/documents/${number}`);

// Documents used to be kept in the browser, shared by everyone who used it.
// They stay there until someone moves them to their account.
const BROWSER_KEY = "invoice_history";

export const getBrowserDocuments = () => {
  try {
    const documents = JSON.parse(localStorage.getItem(BROWSER_KEY));
    return Array.isArray(documents) ? documents : [];
  } catch {
    return [];
  }
};

// Moves what it can, and returns how many that was.
export const moveBrowserDocuments = async () => {
  const { imported } = await apiRequest("POST", "/documents/import", {
    documents: getBrowserDocuments(),
  });
  const left = getBrowserDocuments().filter(
    (document) => !imported.includes(document?.invoiceNumber),
  );
  if (left.length > 0) localStorage.setItem(BROWSER_KEY, JSON.stringify(left));
  else localStorage.removeItem(BROWSER_KEY);
  return imported.length;
};
