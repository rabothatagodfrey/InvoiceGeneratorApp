// The rules for quotations and invoices, apart from the database.
import { HttpError } from "./httpError.js";
import { requiredText } from "./validation.js";

const PREFIXES = { quote: "QUO", invoice: "INV" };
const NAMES = { quote: "Quotation", invoice: "Invoice" };
export const SENT_STATUS = { quote: "waiting", invoice: "sent" };

export const notFound = () =>
  new HttpError(404, "This document no longer exists");

export const generateNumber = (type) => {
  const month = new Date().toISOString().slice(0, 7).replace("-", "");
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return `${PREFIXES[type]}-${month}-${random}`;
};

export const isNumber = (type, number) =>
  typeof number === "string" &&
  new RegExp(`^${PREFIXES[type]}-\\d{6}-\\d{4}$`).test(number);

export const readType = (body) => {
  if (!Object.hasOwn(PREFIXES, body.type)) {
    throw new HttpError(400, "Choose a quotation or an invoice", "type");
  }
  return body.type;
};

// ---- What a document contains

const toCents = (amount) => Math.round(amount * 100) / 100;

const requiredNumber = (value, label, min, max) => {
  if (typeof value !== "number" || !(value >= min && value <= max)) {
    throw new HttpError(400, `${label} is not a valid number`);
  }
  return value;
};

const optionalText = (body, field, label, maxLength) =>
  body[field] ? requiredText(body, field, label, maxLength) : "";

const readItem = (item, index) => {
  const body = item ?? {};
  return {
    id: index + 1,
    name: requiredText(body, "name", "Item name", 300),
    description: optionalText(body, "description", "Description", 1000),
    quantity: requiredNumber(body.quantity, "Quantity", 0.0001, 1e6),
    price: requiredNumber(body.price, "Price", 0, 1e9),
  };
};

const readDeposit = (deposit) => {
  if (!deposit) return null;
  if (deposit.type !== "percent" && deposit.type !== "amount") {
    throw new HttpError(400, "Choose how to set the deposit");
  }
  const max = deposit.type === "percent" ? 100 : 1e12;
  return {
    type: deposit.type,
    value: requiredNumber(deposit.value, "Deposit", 0.01, max),
  };
};

const calculateAmounts = ({ items, vatRate, discount, deposit }) => {
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const vatAmount = (subtotal * vatRate) / 100;
  const total = subtotal + vatAmount - discount;
  const depositAmount =
    deposit?.type === "percent"
      ? (total * deposit.value) / 100
      : (deposit?.value ?? 0);
  return { subtotal, vatAmount, total, depositAmount: toCents(depositAmount) };
};

export const readContent = (type, body) => {
  const company = body.companyData ?? {};
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new HttpError(400, "Add at least one item first", "items");
  }
  if (body.items.length > 500) {
    throw new HttpError(400, "That is too many items", "items");
  }

  const content = {
    companyData: {
      companyName: requiredText(company, "companyName", "Company name"),
      companyEmail: optionalText(company, "companyEmail", "Email", 254),
      companyPhone: optionalText(company, "companyPhone", "Phone", 50),
      companyAddress: optionalText(company, "companyAddress", "Address", 300),
      customerName: requiredText(company, "customerName", "Customer name"),
      customerEmail: optionalText(
        company,
        "customerEmail",
        "Customer email",
        254
      ),
    },
    items: body.items.map(readItem),
    vatRate: requiredNumber(body.vatRate, "VAT", 0, 100),
    discount: requiredNumber(body.discount ?? 0, "Discount", 0, 1e12),
    deposit: type === "quote" ? readDeposit(body.deposit) : null,
  };

  const { total, depositAmount } = calculateAmounts(content);
  if (toCents(total) < 0) {
    throw new HttpError(400, "The discount cannot be more than the total");
  }
  if (depositAmount > toCents(total)) {
    throw new HttpError(400, "The deposit cannot be more than the total");
  }
  return content;
};

// ---- Statuses

// A quotation is paid once its invoice is, and a sent invoice is overdue once
// its due date has passed.
const getStatus = (row) => {
  if (
    ["approved", "balance"].includes(row.status) &&
    row.invoice_status === "paid"
  ) {
    return "paid";
  }
  if (row.status === "sent" && row.days_overdue > 0) return "overdue";
  return row.status;
};

// A sent quotation waits for approval. Without a deposit it is then approved.
// With one it waits for the deposit, and then for the remaining amount. Each
// step can be undone.
const getNextStatuses = (row) => {
  const next = {
    quote: {
      draft: ["waiting"],
      waiting: [
        row.content.deposit ? "deposit" : "approved",
        "declined",
        "draft",
      ],
      deposit: ["balance", "declined", "waiting"],
      balance: ["deposit", "waiting"],
      approved: ["waiting"],
      declined: ["waiting"],
    },
    invoice: {
      draft: ["sent", "paid"],
      sent: ["draft", "paid", "overdue"],
      overdue: ["draft", "paid"],
      paid: ["draft"],
    },
  };
  return next[row.type][getStatus(row)] ?? [];
};

export const checkStatusChange = (row, status) => {
  if (!getNextStatuses(row).includes(status)) {
    throw new HttpError(
      409,
      `${NAMES[row.type]} ${row.number} has changed. Refresh the page and try again.`
    );
  }
};

// The dates a document holds once it has this status. `row` is what was saved
// before, if anything.
export const getDates = (status, row) => {
  const now = new Date();
  const isAgreed = ["deposit", "balance", "approved"].includes(status);
  return {
    sent_at: status === "draft" ? null : (row?.sent_at ?? now),
    approved_at: isAgreed ? (row?.approved_at ?? now) : null,
    deposit_paid_at: status === "balance" ? now : null,
    declined_at: status === "declined" ? now : null,
    paid_at: status === "paid" ? now : null,
  };
};

// The invoice that an approved quotation turns into.
export const toInvoice = (quote) => {
  if (!["approved", "balance"].includes(getStatus(quote))) {
    throw new HttpError(409, "The customer has not approved this quotation");
  }
  if (quote.invoice_number) {
    throw new HttpError(409, `This already became ${quote.invoice_number}`);
  }
  return {
    content: { ...quote.content, deposit: null },
    depositPaid: quote.deposit_paid_at
      ? calculateAmounts(quote.content).depositAmount
      : 0,
  };
};

// A document as the frontend sees it.
export const publicDocument = (row) => ({
  type: row.type,
  invoiceNumber: row.number,
  status: getStatus(row),
  nextStatuses: getNextStatuses(row),
  ...row.content,
  ...calculateAmounts(row.content),
  quoteNumber: row.quote_number,
  depositPaid: Number(row.deposit_paid),
  createdInvoiceNumber: row.invoice_number,
  dueDate: row.due_date,
  daysOverdue: Math.max(0, row.days_overdue),
  sentAt: row.sent_at,
  approvedAt: row.approved_at,
  depositPaidAt: row.deposit_paid_at,
  declinedAt: row.declined_at,
  paidAt: row.paid_at ?? row.invoice_paid_at,
  updatedAt: row.updated_at,
});

// ---- Documents saved in the browser, before accounts had their own

const readDate = (value) => {
  const date = typeof value === "string" ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

const readOldStatus = (type, old) => {
  const status = String(old.status);
  if (type === "invoice") {
    return ["sent", "overdue", "paid"].includes(status) ? status : "draft";
  }
  if (["approved", "balance", "paid"].includes(status)) {
    return old.depositPaidAt ? "balance" : "approved";
  }
  if (status === "deposit" && !old.deposit) return "waiting";
  return ["waiting", "deposit", "declined"].includes(status) ? status : "draft";
};

// Returns null for something that cannot be read.
export const readOldDocument = (old) => {
  try {
    const type = readType({ type: old.type ?? "invoice" });
    if (!isNumber(type, old.invoiceNumber)) return null;
    const status = readOldStatus(type, old);
    const isInvoice = type === "invoice";
    const depositPaid = Number(old.depositPaid);
    return {
      type,
      number: old.invoiceNumber,
      status,
      content: readContent(type, old),
      quote_number:
        isInvoice && isNumber("quote", old.quoteNumber)
          ? old.quoteNumber
          : null,
      deposit_paid:
        isInvoice && depositPaid > 0 && depositPaid < 1e12 ? depositPaid : 0,
      due_date:
        isInvoice && status !== "draft"
          ? (readDate(old.dueDate)?.toISOString().slice(0, 10) ?? null)
          : null,
      // Dates that were kept win over today.
      ...Object.fromEntries(
        Object.entries(getDates(status)).map(([column, fallback]) => [
          column,
          fallback && (readDate(old[toCamelCase(column)]) ?? fallback),
        ])
      ),
      created_at: readDate(old.createdAt) ?? new Date(),
    };
  } catch (error) {
    if (error instanceof HttpError || error instanceof TypeError) return null;
    throw error;
  }
};

const toCamelCase = (column) =>
  column.replace(/_(\w)/g, (match, letter) => letter.toUpperCase());
