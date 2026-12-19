import { formatCurrency } from "./calculations";
import { describeDocument } from "./documents";

const BLUE = [36, 87, 230];
const INK = [27, 35, 51];
const MUTED = [88, 97, 116];
const LINE = [221, 226, 236];
const TINT = [237, 242, 255];

const MARGIN = 20;
// Nothing but the closing note goes below this line.
const BOTTOM = 262;

// The fonts built into a PDF have no narrow space, which some browsers put in
// amounts.
const plain = (text) => text.replace(/\s/g, " ");
const money = (amount) => plain(formatCurrency(amount));

// Saves a quotation or invoice as an A4 PDF, laid out like the one on screen.
export const downloadInvoicePdf = async (invoice) => {
  const { companyData, items, invoiceNumber, invoiceDate } = invoice;
  const details = describeDocument(invoice);
  // Loaded only when needed, because it is large.
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF("p", "mm", "a4");
  const right = pdf.internal.pageSize.getWidth() - MARGIN;
  let y = 28;

  const write = (
    text,
    x,
    top,
    { size = 10, bold = false, color = INK, align = "left" } = {},
  ) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    pdf.text(text, x, top, { align });
  };

  const wrap = (text, width, size, bold = false) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    return pdf.splitTextToSize(text, width);
  };

  const makeRoom = (height) => {
    if (y + height <= BOTTOM) return;
    pdf.addPage();
    y = 28;
  };

  // Sender on the left, invoice details on the right
  write(details.title, right, y, {
    size: 22,
    bold: true,
    color: BLUE,
    align: "right",
  });
  write(invoiceNumber, right, y + 8, { color: MUTED, align: "right" });
  write(invoiceDate, right, y + 14, { color: MUTED, align: "right" });

  if (details.reference)
    write(details.reference, right, y + 20, { color: MUTED, align: "right" });

  const headerBottom = y + (details.reference ? 20 : 14);
  const name = wrap(companyData.companyName, 100, 16, true);
  write(name, MARGIN, y, { size: 16, bold: true });
  y += name.length * 7;
  [
    companyData.companyAddress,
    companyData.companyEmail,
    companyData.companyPhone,
  ]
    .filter(Boolean)
    .forEach((detail) => {
      const lines = wrap(detail, 100, 10);
      write(lines, MARGIN, y, { color: MUTED });
      y += lines.length * 5;
    });
  y = Math.max(y, headerBottom) + 12;

  // Customer
  const customer = wrap(companyData.customerName, 155, 13, true);
  const customerHeight = 16 + customer.length * 6;
  pdf.setFillColor(...TINT);
  pdf.roundedRect(
    MARGIN,
    y,
    right - MARGIN,
    customerHeight + (companyData.customerEmail ? 4 : 0),
    4,
    4,
    "F",
  );
  write(details.customerLabel, MARGIN + 7, y + 8, { size: 9, color: MUTED });
  write(customer, MARGIN + 7, y + 15, { size: 13, bold: true });
  if (companyData.customerEmail) {
    write(companyData.customerEmail, MARGIN + 7, y + customerHeight, {
      color: MUTED,
    });
  }
  y += customerHeight + 18;

  // Items
  const columns = { quantity: 118, price: 152 };
  write("Item", MARGIN, y, { size: 9, color: MUTED });
  write("Qty", columns.quantity, y, { size: 9, color: MUTED, align: "right" });
  write("Price", columns.price, y, { size: 9, color: MUTED, align: "right" });
  write("Amount", right, y, { size: 9, color: MUTED, align: "right" });
  y += 8;

  items.forEach((item) => {
    const title = wrap(item.name, 78, 10, true);
    const description = item.description ? wrap(item.description, 78, 9) : [];
    const height = title.length * 5 + description.length * 4.5;
    makeRoom(height + 6);

    pdf.setDrawColor(...LINE);
    pdf.setLineWidth(0.2);
    pdf.line(MARGIN, y - 5, right, y - 5);
    write(title, MARGIN, y + 1, { bold: true });
    if (description.length > 0) {
      write(description, MARGIN, y + 1 + title.length * 5, {
        size: 9,
        color: MUTED,
      });
    }
    write(String(item.quantity), columns.quantity, y + 1, { align: "right" });
    write(money(item.price), columns.price, y + 1, { align: "right" });
    write(money(item.quantity * item.price), right, y + 1, {
      bold: true,
      align: "right",
    });
    y += height + 6;
  });

  // Totals
  const rowCount = details.rows.length + details.rowsAfterTotal.length;
  makeRoom(24 + rowCount * 7);
  y += 4;
  const left = right - 80;
  const addRow = ([label, amount]) => {
    write(label, left + 6, y, { color: MUTED });
    write(plain(amount), right - 6, y, { align: "right" });
    y += 7;
  };
  details.rows.forEach(addRow);

  pdf.setFillColor(...BLUE);
  pdf.roundedRect(left, y - 2, right - left, 14, 4, 4, "F");
  const white = [255, 255, 255];
  write(details.total[0], left + 6, y + 7, {
    size: 12,
    bold: true,
    color: white,
  });
  write(plain(details.total[1]), right - 6, y + 7, {
    size: 13,
    bold: true,
    color: white,
    align: "right",
  });

  y += 19;
  details.rowsAfterTotal.forEach(addRow);

  write(details.terms, MARGIN, 278, { size: 9, color: MUTED });

  pdf.save(`${invoiceNumber}.pdf`);
};
