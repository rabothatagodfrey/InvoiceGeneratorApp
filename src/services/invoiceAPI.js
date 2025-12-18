import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  generateInvoiceNumber,
  DEFAULT_VAT_RATE,
} from "../utils/calculations";

/**
 * Generate invoice from request data
 * Configured for South African Rand (ZAR) and VAT
 */
export const generateInvoiceFromRequest = (requestData) => {
  const {
    company,
    customer,
    items,
    vatRate = DEFAULT_VAT_RATE,
    discount = 0,
    currency = "ZAR",
  } = requestData;

  // Validate required fields
  if (!company?.name) {
    throw new Error("Company name is required");
  }
  if (!customer?.name) {
    throw new Error("Customer name is required");
  }
  if (!items || items.length === 0) {
    throw new Error("At least one item is required");
  }

  // Calculate totals
  const subtotal = calculateSubtotal(items);
  const vatAmount = calculateVAT(subtotal, vatRate);
  const total = calculateTotal(subtotal, vatAmount, discount);

  // Generate invoice
  const invoice = {
    invoiceNumber: generateInvoiceNumber(),
    invoiceDate: new Date().toISOString(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: "pending",
    currency: "ZAR",

    company: {
      name: company.name,
      email: company.email || "",
      phone: company.phone || "",
      address: company.address || "",
      vatNumber: company.vatNumber || "",
    },

    customer: {
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    },

    items: items.map((item, index) => ({
      id: item.id || index + 1,
      name: item.name,
      description: item.description || "",
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.price) || 0,
      total: (Number(item.quantity) || 1) * (Number(item.price) || 0),
    })),

    summary: {
      subtotal,
      vatRate,
      vatAmount,
      discount,
      total,
      currency: "ZAR",
    },

    metadata: {
      createdAt: new Date().toISOString(),
      source: requestData.source || "api",
      version: "1.0",
      region: "ZA",
    },
  };

  return invoice;
};

/**
 * Validate invoice request data
 */
export const validateInvoiceRequest = (data) => {
  const errors = [];

  if (!data.company?.name) {
    errors.push("Company name is required");
  }

  if (!data.customer?.name) {
    errors.push("Customer name is required");
  }

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.push("At least one item is required");
  } else {
    data.items.forEach((item, index) => {
      if (!item.name) {
        errors.push(`Item ${index + 1}: Name is required`);
      }
      if (!item.price || isNaN(Number(item.price))) {
        errors.push(`Item ${index + 1}: Valid price is required`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Example request format for e-commerce integration (South African)
 */
export const exampleRequest = {
  company: {
    name: "Your Company (Pty) Ltd",
    email: "sales@company.co.za",
    phone: "+27 11 123 4567",
    address: "123 Main Road, Sandton, Johannesburg, 2196",
    vatNumber: "4123456789",
  },
  customer: {
    name: "Customer Name",
    email: "customer@email.co.za",
    phone: "+27 82 123 4567",
    address: "456 Customer Street, Cape Town, 8001",
  },
  items: [
    {
      name: "Web Development Services",
      description: "Custom website development",
      quantity: 1,
      price: 15000.0,
    },
    {
      name: "Monthly Hosting",
      description: "Cloud hosting package",
      quantity: 12,
      price: 299.0,
    },
    {
      name: "SSL Certificate",
      description: "Annual SSL certificate",
      quantity: 1,
      price: 850.0,
    },
  ],
  vatRate: 15,
  discount: 500,
  currency: "ZAR",
  source: "woocommerce",
};
