import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { company, individual, startTestServer } from "./helpers.js";

let server;
let client;
before(async () => {
  server = await startTestServer();
});
beforeEach(async () => {
  await server.pool.query("truncate attempts, accounts cascade");
  client = server.createClient();
  await client.post("/auth/signup", individual());
});
after(() => server.stop());

const quote = (overrides) => ({
  type: "quote",
  invoiceNumber: "QUO-202612-0001",
  status: "waiting",
  companyData: { companyName: "Vendor", customerName: "Customer" },
  items: [{ name: "Geyser", quantity: 2, price: 500 }],
  vatRate: 15,
  discount: 0,
  deposit: null,
  ...overrides,
});

const invoice = (overrides) =>
  quote({
    type: "invoice",
    invoiceNumber: "INV-202612-0001",
    status: "sent",
    ...overrides,
  });

const setStatus = async (number, status) => {
  const response = await client.put(`/documents/${number}/status`, { status });
  assert.equal(response.status, 200, JSON.stringify(response.body));
  return response.body.document;
};

const list = async () => (await client.get("/documents")).body.documents;

test("a saved quotation comes back with its totals", async () => {
  const saved = await client.post(
    "/documents",
    quote({ discount: 50, deposit: { type: "percent", value: 50 } })
  );
  assert.equal(saved.status, 201);
  const [document] = await list();
  assert.deepEqual(document, saved.body.document);
  assert.equal(document.status, "waiting");
  assert.equal(document.subtotal, 1000);
  assert.equal(document.vatAmount, 150);
  assert.equal(document.total, 1100);
  assert.equal(document.depositAmount, 550);
  assert.equal(document.companyData.customerName, "Customer");
});

test("an account cannot see or change the documents of another", async () => {
  await client.post("/documents", invoice());
  await client.post("/documents", quote());
  const other = server.createClient();
  await other.post("/auth/signup", individual({ email: "other@example.com" }));

  assert.deepEqual((await other.get("/documents")).body.documents, []);
  const path = "/documents/INV-202612-0001";
  const attempts = [
    other.put(path, invoice({ status: "draft" })),
    other.put(`${path}/status`, { status: "paid" }),
    other.put(`${path}/due-date`, { dueDate: "2030-01-01" }),
    other.post("/documents/QUO-202612-0001/invoice"),
    other.delete(path),
  ];
  for (const { status } of await Promise.all(attempts)) {
    assert.equal(status, 404);
  }

  // The same number may be used by both, and stays separate.
  await other.post("/documents", invoice({ vatRate: 0 }));
  await other.delete(path);
  assert.equal((await list()).length, 2);
  assert.equal((await list()).find((d) => d.type === "invoice").status, "sent");
});

test("only signed-in people can use documents", async () => {
  const visitor = server.createClient();
  assert.equal((await visitor.get("/documents")).status, 401);
  assert.equal((await visitor.post("/documents", quote())).status, 401);
  assert.equal((await visitor.post("/documents/import", {})).status, 401);
});

test("company staff share documents once they have their own password", async () => {
  const owner = server.createClient();
  await owner.post("/auth/signup", company());
  await owner.post("/documents", quote());
  const added = await owner.post("/team", { username: "sam" });

  const staff = server.createClient();
  const { temporaryPassword } = added.body;
  await staff.post("/auth/login", {
    login: added.body.member.login,
    password: temporaryPassword,
  });
  assert.equal((await staff.get("/documents")).status, 403);

  await staff.post("/auth/change-password", {
    currentPassword: temporaryPassword,
    password: "a new password",
    confirmPassword: "a new password",
  });
  assert.equal((await staff.get("/documents")).body.documents.length, 1);
});

test("a quotation with a deposit becomes an invoice for the rest, then paid", async () => {
  const number = "QUO-202612-0001";
  await client.post(
    "/documents",
    quote({ deposit: { type: "amount", value: 400 } })
  );
  const early = await client.post(`/documents/${number}/invoice`);
  assert.equal(early.status, 409);

  assert.ok((await setStatus(number, "deposit")).approvedAt);
  const agreed = await setStatus(number, "balance");
  assert.ok(agreed.depositPaidAt);

  const created = await client.post(`/documents/${number}/invoice`);
  assert.equal(created.status, 201);
  const { document } = created.body;
  assert.equal(document.status, "draft");
  assert.equal(document.quoteNumber, number);
  assert.equal(document.depositPaid, 400);
  assert.equal(document.total, 1150);
  const again = await client.post(`/documents/${number}/invoice`);
  assert.equal(again.status, 409);

  const findQuote = async () => (await list()).find((d) => d.type === "quote");
  assert.equal(
    (await findQuote()).createdInvoiceNumber,
    document.invoiceNumber
  );
  await setStatus(document.invoiceNumber, "paid");
  assert.equal((await findQuote()).status, "paid");
  assert.ok((await findQuote()).paidAt);
  await setStatus(document.invoiceNumber, "draft");
  assert.equal((await findQuote()).status, "balance");

  // Editing the invoice keeps the deposit.
  const edited = await client.put(
    `/documents/${document.invoiceNumber}`,
    invoice({ vatRate: 0 })
  );
  assert.equal(edited.body.document.depositPaid, 400);

  await client.delete(`/documents/${document.invoiceNumber}`);
  assert.equal((await findQuote()).createdInvoiceNumber, null);
});

test("a quotation without a deposit is approved at once, and never skips a step", async () => {
  const number = "QUO-202612-0001";
  await client.post("/documents", quote({ status: "draft" }));
  for (const status of ["approved", "balance", "paid", "sent", undefined]) {
    const response = await client.put(`/documents/${number}/status`, {
      status,
    });
    assert.equal(response.status, 409);
  }
  await setStatus(number, "waiting");
  await setStatus(number, "approved");
  const created = await client.post(`/documents/${number}/invoice`);
  assert.equal(created.body.document.depositPaid, 0);
});

test("saving an approved quotation again clears the approval", async () => {
  await client.post("/documents", quote());
  await setStatus("QUO-202612-0001", "approved");
  const { body } = await client.put("/documents/QUO-202612-0001", quote());
  assert.equal(body.document.status, "waiting");
  assert.equal(body.document.approvedAt, null);
});

test("a taken number is replaced instead of overwriting", async () => {
  await client.post("/documents", invoice());
  const second = await client.post("/documents", invoice({ vatRate: 0 }));
  assert.equal(second.status, 201);
  assert.notEqual(second.body.document.invoiceNumber, "INV-202612-0001");
  assert.equal((await list()).length, 2);
});

test("an invoice is due 30 days after it is sent, and overdue after that", async () => {
  const number = "INV-202612-0001";
  const draft = await client.post("/documents", invoice({ status: "draft" }));
  assert.equal(draft.body.document.dueDate, null);
  const days = (date) => Math.round((new Date(date) - Date.now()) / 86400000);
  assert.ok(
    Math.abs(days((await setStatus(number, "sent")).dueDate) - 30) <= 1
  );

  const setDue = (dueDate) =>
    client.put(`/documents/${number}/due-date`, { dueDate });
  const late = (await setDue("2020-01-01")).body.document;
  assert.equal(late.status, "overdue");
  assert.ok(late.daysOverdue > 0);
  const later = (await setDue("2090-01-01")).body.document;
  assert.equal(later.status, "sent");
  assert.equal(later.dueDate, "2090-01-01");
  assert.equal((await setDue("2026-02-31")).status, 400);

  // Saving again keeps the date that was chosen.
  const saved = await client.put(`/documents/${number}`, invoice());
  assert.equal(saved.body.document.dueDate, "2090-01-01");
});

test("wrong details are refused", async () => {
  const cases = [
    { type: "other" },
    { invoiceNumber: "INV-202612-0001" },
    { status: "approved" },
    { companyData: { companyName: "Vendor" } },
    { items: [] },
    { items: [null] },
    { items: [{ name: "Geyser", quantity: "2", price: 500 }] },
    { items: [{ name: "Geyser", quantity: -1, price: 500 }] },
    { vatRate: 101 },
    { discount: 2000 },
    { deposit: { type: "amount", value: 5000 } },
    { deposit: { type: "percent", value: 0 } },
  ];
  for (const overrides of cases) {
    const { status } = await client.post("/documents", quote(overrides));
    assert.equal(status, 400, JSON.stringify(overrides));
  }
  assert.deepEqual(await list(), []);
});

test("documents from the browser move over once, with their status and dates", async () => {
  const documents = [
    // Saved before quotations existed, so without a type.
    {
      ...invoice({ type: undefined, status: "sent" }),
      dueDate: "2090-02-01T00:00:00.000Z",
      sentAt: "2026-12-01T08:00:00.000Z",
      createdAt: "2026-12-01T08:00:00.000Z",
    },
    {
      ...quote({ status: "paid", deposit: { type: "percent", value: 50 } }),
      depositPaidAt: "2026-12-02T08:00:00.000Z",
    },
    {
      ...invoice({ invoiceNumber: "INV-202612-0002", status: "paid" }),
      quoteNumber: "QUO-202612-0001",
      depositPaid: 575,
    },
    { invoiceNumber: "INV-202612-0003" },
    null,
  ];
  const first = await client.post("/documents/import", { documents });
  assert.deepEqual(first.body.imported, [
    "INV-202612-0001",
    "QUO-202612-0001",
    "INV-202612-0002",
  ]);
  const again = await client.post("/documents/import", { documents });
  assert.deepEqual(again.body.imported, []);

  const saved = Object.fromEntries(
    (await list()).map((document) => [document.invoiceNumber, document])
  );
  assert.equal(saved["INV-202612-0001"].dueDate, "2090-02-01");
  assert.equal(saved["INV-202612-0001"].sentAt, "2026-12-01T08:00:00.000Z");
  assert.equal(saved["QUO-202612-0001"].status, "paid");
  assert.equal(
    saved["QUO-202612-0001"].depositPaidAt,
    "2026-12-02T08:00:00.000Z"
  );
  assert.equal(saved["INV-202612-0002"].depositPaid, 575);
});
