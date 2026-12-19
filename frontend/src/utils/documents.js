import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  formatCurrency,
} from "./calculations";

export const TYPE_NAMES = { quote: "Quotation", invoice: "Invoice" };
const NUMBER_PREFIXES = { quote: "QUO", invoice: "INV" };

const COMPANY_FIELDS = [
  "companyName",
  "companyEmail",
  "companyPhone",
  "companyAddress",
  "customerName",
  "customerEmail",
];

export const withPrefix = (number, type) =>
  number.replace(/^[A-Z]+/, NUMBER_PREFIXES[type]);

const toCents = (amount) => Math.round(amount * 100) / 100;

// A deposit is { type: "percent" | "amount", value }, or null when none is
// needed.
const calculateDeposit = (deposit, total) => {
  if (!deposit) return 0;
  return toCents(
    deposit.type === "percent" ? (total * deposit.value) / 100 : deposit.value,
  );
};

export const getDepositError = (deposit, total) => {
  if (!deposit) return null;
  if (!(deposit.value > 0)) return "Enter how much the deposit is";
  if (calculateDeposit(deposit, total) > toCents(total))
    return "The deposit cannot be more than the total";
  return null;
};

export const calculateAmounts = ({ items, vatRate, discount, deposit }) => {
  const subtotal = calculateSubtotal(items);
  const vatAmount = calculateVAT(subtotal, vatRate);
  const total = calculateTotal(subtotal, vatAmount, discount);
  return {
    subtotal,
    vatAmount,
    total,
    depositAmount: calculateDeposit(deposit, total),
  };
};

const flatten = ({ companyData, items, vatRate, discount, deposit }) =>
  JSON.stringify([
    COMPANY_FIELDS.map((field) => companyData[field].trim()),
    items.map((item) => [
      item.name.trim(),
      item.description.trim(),
      item.quantity,
      item.price,
    ]),
    vatRate,
    discount,
    deposit && [deposit.type, deposit.value],
  ]);

export const hasSameContent = (first, second) =>
  flatten(first) === flatten(second);

// What the customer still has to pay on an invoice.
export const getAmountDue = ({ total = 0, depositPaid = 0 }) =>
  toCents(toCents(total) - depositPaid);

// The words and sums that the preview and the PDF both show.
export const describeDocument = (document) => {
  const { vatRate, discount, subtotal, vatAmount, total } = document;
  const { deposit, depositAmount, depositPaid, quoteNumber } = document;

  const rows = [
    ["Subtotal", formatCurrency(subtotal)],
    [`VAT at ${vatRate}%`, formatCurrency(vatAmount)],
  ];
  if (discount > 0) rows.push(["Discount", `-${formatCurrency(discount)}`]);

  if (document.type === "quote") {
    const share = deposit?.type === "percent" ? ` (${deposit.value}%)` : "";
    const balance = toCents(toCents(total) - depositAmount);
    return {
      title: "Quotation",
      customerLabel: "Quotation for",
      rows,
      total: ["Total", formatCurrency(total)],
      rowsAfterTotal:
        depositAmount > 0
          ? [
              [`Deposit${share}`, formatCurrency(depositAmount)],
              ["Balance after deposit", formatCurrency(balance)],
            ]
          : [],
      terms: `This quotation is valid for 30 days.${
        depositAmount > 0 ? " The deposit is due once you approve it." : ""
      }`,
    };
  }

  if (depositPaid > 0)
    rows.push(
      ["Total", formatCurrency(total)],
      ["Deposit paid", `-${formatCurrency(depositPaid)}`],
    );
  return {
    title: "Tax invoice",
    customerLabel: "Bill to",
    reference: quoteNumber && `For ${quoteNumber}`,
    rows,
    total:
      depositPaid > 0
        ? ["Amount due", formatCurrency(getAmountDue(document))]
        : ["Total", formatCurrency(total)],
    rowsAfterTotal: [],
    terms:
      "Payment is due within 30 days. Please use the invoice number as your reference.",
  };
};
