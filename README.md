# Lito For Business

Two packages in one repository:

- `frontend/`: the React app
- `backend/`: the Express API, which stores accounts, quotations and
  invoices in Postgres

## Set up once

You need Node 22 or newer and a running Postgres.

1. Install the packages:

   ```
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Copy `backend/.env.example` to `backend/.env` and fill in `PGPASSWORD`, your
   Postgres password. Git ignores `.env`.

3. Create the database and its tables:

   ```
   cd backend
   npm run db:setup
   ```

   Run this again after pulling a change to `backend/db/schema.sql`. It keeps
   what is already saved.

## Run it

Use two terminals:

```
cd backend
npm run dev
```

```
cd frontend
npm start
```

The app opens on http://localhost:3000 and the API runs on http://localhost:4000.

## Test the API

```
cd backend
npm test
```

The tests use their own database, `invoice_generator_test`, and empty it on
every run.

## Put it online

`vercel.json` runs both packages as one Vercel project, so the app and its API
share one address. In the project's settings, the Framework Preset is "Services"
and the Root Directory is empty. The project needs a Postgres database connected
to it, which sets `DATABASE_URL`. Every deployment creates missing tables, and
stops if there is no database. A push to `main` goes online.

## Accounts

- **Individual vendor:** signs up and signs in with an email address.
- **Company:** the owner signs up with the company name, registration number and
  an email address, and becomes the admin.
- **Company staff:** the admin adds them under Team. They sign in with a username
  such as `sam@example-trading`, and choose their own password the first time.

## Quotations and invoices

Each account sees only its own, and company staff share those of the company.
Anything saved in a browser before this existed stays there until someone signed
in presses "Move to my account" in the list.
