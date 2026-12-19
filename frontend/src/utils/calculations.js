export const calculateSubtotal = (items) => {
  return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
};

export const calculateVAT = (subtotal, vatRate) => {
  return subtotal * (vatRate / 100);
};

// Keep old function name for backward compatibility
export const calculateTax = calculateVAT;

export const calculateTotal = (subtotal, vat, discount = 0) => {
  return subtotal + vat - discount;
};

export const formatCurrency = (amount, currency = "ZAR") => {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Alternative format without symbol (just R prefix)
export const formatRand = (amount) => {
  return `R ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
};

export const generateInvoiceNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `INV-${year}${month}-${random}`;
};

// South African VAT rate (standard is 15%)
export const DEFAULT_VAT_RATE = 15;
