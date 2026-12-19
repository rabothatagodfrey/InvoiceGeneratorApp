import { Router } from "express";
import { withTransaction } from "../db.js";
import {
  checkStatusChange,
  generateNumber,
  getDates,
  isNumber,
  notFound,
  publicDocument,
  readContent,
  readOldDocument,
  readType,
  SENT_STATUS,
  toInvoice,
} from "../documents.js";
import { HttpError } from "../httpError.js";
import { requireReadyUser } from "../sessions.js";

const TODAY = "(now() at time zone 'Africa/Johannesburg')::date";

// Each document with the invoice made from it, if it is a quotation that has
// one. Dates are read as text, because a due date has no time zone.
const SELECT = `
  select d.id, d.type, d.number, d.status, d.content, d.quote_number,
         d.deposit_paid, d.due_date::text, ${TODAY} - d.due_date as days_overdue,
         d.sent_at, d.approved_at, d.deposit_paid_at, d.declined_at, d.paid_at,
         d.updated_at, i.number as invoice_number, i.status as invoice_status,
         i.paid_at as invoice_paid_at
    from documents d
    left join documents i
      on i.account_id = d.account_id and i.quote_number = d.number`;

const findDocument = async (db, accountId, number) => {
  const { rows } = await db.query(
    `${SELECT} where d.account_id = $1 and d.number = $2 for update of d`,
    [accountId, number]
  );
  if (rows.length === 0) throw notFound();
  return rows[0];
};

// Returns false if the number is taken, or the quotation has its invoice.
const insertDocument = async (db, accountId, document) => {
  const values = { account_id: accountId, ...document };
  const columns = Object.keys(values);
  const { rowCount } = await db.query(
    `insert into documents (${columns.join(", ")})
     values (${columns.map((column, index) => `$${index + 1}`).join(", ")})
     on conflict do nothing`,
    Object.values(values)
  );
  return rowCount === 1;
};

const updateDocument = (db, id, changes) => {
  const columns = Object.keys(changes);
  return db.query(
    `update documents
        set ${columns.map((column, index) => `${column} = $${index + 2}`).join(", ")},
            updated_at = now()
      where id = $1`,
    [id, ...Object.values(changes)]
  );
};

// An invoice is due 30 days after it is sent, unless someone chose a date.
const setDueDate = (db, accountId, number) =>
  db.query(
    `update documents
        set due_date = case when status <> 'draft'
                            then coalesce(due_date, ${TODAY} + 30) end
      where account_id = $1 and number = $2 and type = 'invoice'`,
    [accountId, number]
  );

// Uses the number the person saw if it is free, and otherwise picks another.
const createDocument = async (db, accountId, document, wantedNumber) => {
  let number = wantedNumber ?? generateNumber(document.type);
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (await insertDocument(db, accountId, { ...document, number })) {
      await setDueDate(db, accountId, number);
      return number;
    }
    number = generateNumber(document.type);
  }
  throw new HttpError(409, "Could not find a free number. Please try again.");
};

const readSaveStatus = (type, body) => {
  if (body.status === "draft" || body.status === SENT_STATUS[type]) {
    return body.status;
  }
  throw new HttpError(400, "This status is not valid", "status");
};

const readDueDate = (body) => {
  const { dueDate } = body;
  if (
    typeof dueDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
    new Date(`${dueDate}T00:00:00Z`).toJSON()?.slice(0, 10) !== dueDate
  ) {
    throw new HttpError(400, "Choose a valid date", "dueDate");
  }
  return dueDate;
};

export const documentRoutes = (pool) => {
  const router = Router();
  router.use(requireReadyUser);

  // Runs a change on this account's documents, and answers with the result.
  const change =
    (work, status = 200) =>
    async (req, res) => {
      const accountId = req.user.account_id;
      const document = await withTransaction(pool, async (db) => {
        const number = await work(db, accountId, req);
        return publicDocument(await findDocument(db, accountId, number));
      });
      res.status(status).json({ document });
    };

  router.get("/", async (req, res) => {
    const { rows } = await pool.query(
      `${SELECT} where d.account_id = $1 order by d.created_at desc, d.id desc`,
      [req.user.account_id]
    );
    res.json({ documents: rows.map(publicDocument) });
  });

  router.post(
    "/",
    change((db, accountId, req) => {
      const body = req.body ?? {};
      const type = readType(body);
      if (!isNumber(type, body.invoiceNumber)) {
        throw new HttpError(400, "This number is not valid", "invoiceNumber");
      }
      const status = readSaveStatus(type, body);
      const content = readContent(type, body);
      return createDocument(
        db,
        accountId,
        { type, status, content, ...getDates(status) },
        body.invoiceNumber
      );
    }, 201)
  );

  router.put(
    "/:number",
    change(async (db, accountId, req) => {
      const row = await findDocument(db, accountId, req.params.number);
      const body = req.body ?? {};
      const status = readSaveStatus(row.type, body);
      const content = readContent(row.type, body);
      await updateDocument(db, row.id, {
        status,
        content,
        ...getDates(status, row),
      });
      await setDueDate(db, accountId, row.number);
      return row.number;
    })
  );

  router.put(
    "/:number/status",
    change(async (db, accountId, req) => {
      const row = await findDocument(db, accountId, req.params.number);
      const status = req.body?.status;
      checkStatusChange(row, status);
      await updateDocument(db, row.id, { status, ...getDates(status, row) });
      await setDueDate(db, accountId, row.number);
      return row.number;
    })
  );

  router.put(
    "/:number/due-date",
    change(async (db, accountId, req) => {
      const row = await findDocument(db, accountId, req.params.number);
      if (row.type !== "invoice" || !["sent", "overdue"].includes(row.status)) {
        throw new HttpError(409, "Only a sent invoice has a due date");
      }
      // Sent again, so that the new date decides whether it is overdue.
      await updateDocument(db, row.id, {
        due_date: readDueDate(req.body ?? {}),
        status: "sent",
      });
      return row.number;
    })
  );

  router.post(
    "/:number/invoice",
    change(async (db, accountId, req) => {
      const quote = await findDocument(db, accountId, req.params.number);
      const { content, depositPaid } = toInvoice(quote);
      return createDocument(db, accountId, {
        type: "invoice",
        status: "draft",
        content,
        quote_number: quote.number,
        deposit_paid: depositPaid,
      });
    }, 201)
  );

  router.delete("/:number", async (req, res) => {
    const { rowCount } = await pool.query(
      "delete from documents where account_id = $1 and number = $2",
      [req.user.account_id, req.params.number]
    );
    if (rowCount === 0) throw notFound();
    res.status(204).end();
  });

  // Takes in what was saved in a browser, and answers with the numbers that
  // are now safe to remove there.
  router.post("/import", async (req, res) => {
    const old = req.body?.documents;
    if (!Array.isArray(old) || old.length > 5000) {
      throw new HttpError(400, "There is nothing to move");
    }
    const imported = await withTransaction(pool, async (db) => {
      const numbers = [];
      for (const document of old.map(readOldDocument).filter(Boolean)) {
        if (await insertDocument(db, req.user.account_id, document)) {
          await setDueDate(db, req.user.account_id, document.number);
          numbers.push(document.number);
        }
      }
      return numbers;
    });
    res.json({ imported });
  });

  return router;
};
