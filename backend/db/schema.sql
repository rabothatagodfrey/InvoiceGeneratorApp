-- Safe to run more than once.

create table if not exists accounts (
  id bigint generated always as identity primary key,
  type text not null check (type in ('individual', 'company')),
  company_name text,
  registration_number text,
  owner_name text,
  -- Short company name, used after the @ in staff usernames.
  slug text unique,
  created_at timestamptz not null default now(),
  check (
    type = 'individual'
    or (company_name is not null and registration_number is not null
        and owner_name is not null and slug is not null)
  )
);

create table if not exists users (
  id bigint generated always as identity primary key,
  account_id bigint not null references accounts (id) on delete cascade,
  role text not null check (role in ('admin', 'staff')),
  -- Owners and individuals sign in by email, company staff by username.
  -- Both are stored in lower case.
  email text unique,
  username text unique,
  password_hash text not null,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  check ((email is null) <> (username is null))
);

create index if not exists users_account_id_idx on users (account_id);

create table if not exists sessions (
  -- SHA-256 of the cookie value, so a leaked table cannot be used to sign in.
  token_hash text primary key,
  user_id bigint not null references users (id) on delete cascade,
  expires_at timestamptz not null
);

create index if not exists sessions_user_id_idx on sessions (user_id);

-- Quotations and invoices. Totals are worked out from content when read, so
-- they cannot disagree with it.
create table if not exists documents (
  id bigint generated always as identity primary key,
  account_id bigint not null references accounts (id) on delete cascade,
  type text not null check (type in ('quote', 'invoice')),
  number text not null,
  status text not null,
  -- Sender, customer, items, VAT rate, discount and deposit.
  content jsonb not null,
  -- On an invoice made from a quotation: its number, and the deposit paid.
  quote_number text,
  deposit_paid numeric(14, 2) not null default 0,
  due_date date,
  sent_at timestamptz,
  approved_at timestamptz,
  deposit_paid_at timestamptz,
  declined_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id, number),
  -- A quotation becomes at most one invoice.
  unique (account_id, quote_number),
  -- "paid" on a quotation is not stored: it follows from its invoice.
  check (
    (type = 'quote' and status in
      ('draft', 'waiting', 'deposit', 'balance', 'approved', 'declined'))
    or (type = 'invoice' and status in ('draft', 'sent', 'overdue', 'paid'))
  )
);

-- Recent tries to sign in or sign up, counted per visitor to stop guessing.
create table if not exists attempts (
  key text primary key,
  hits integer not null,
  resets_at timestamptz not null
);
