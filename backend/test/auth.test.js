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
});
after(() => server.stop());

test("an individual signs up, signs out and signs back in", async () => {
  const signup = await client.post("/auth/signup", individual());
  assert.equal(signup.status, 201);
  assert.equal(signup.body.user.account.type, "individual");
  assert.equal((await client.get("/auth/me")).body.user.login, "vendor@example.com");

  await client.post("/auth/logout");
  assert.equal((await client.get("/auth/me")).body.user, null);

  const login = await client.post("/auth/login", {
    login: "Vendor@Example.com",
    password: "correct horse",
  });
  assert.equal(login.status, 200);
  assert.equal((await client.get("/auth/me")).body.user.login, "vendor@example.com");
});

test("a company signs up with its details and gets a short name", async () => {
  const { status, body } = await client.post("/auth/signup", company());
  assert.equal(status, 201);
  assert.equal(body.user.role, "admin");
  assert.deepEqual(body.user.account, {
    type: "company",
    companyName: "Example Trading (Pty) Ltd",
    registrationNumber: "2026/123456/07",
    ownerName: "Test Owner",
    slug: "example-trading",
  });

  const second = await server
    .createClient()
    .post("/auth/signup", company({ email: "other@example.com" }));
  assert.equal(second.body.user.account.slug, "example-trading-2");
});

test("sign-up names the field that is wrong", async () => {
  const cases = [
    [company({ companyName: " " }), "companyName"],
    [company({ registrationNumber: "" }), "registrationNumber"],
    [company({ ownerName: undefined }), "ownerName"],
    [individual({ email: "nope" }), "email"],
    [individual({ password: "short", confirmPassword: "short" }), "password"],
    [individual({ confirmPassword: "different" }), "confirmPassword"],
    [individual({ accountType: "other" }), "accountType"],
  ];
  for (const [body, field] of cases) {
    const response = await client.post("/auth/signup", body);
    assert.equal(response.status, 400);
    assert.equal(response.body.field, field);
  }
  const { rows } = await server.pool.query("select 1 from accounts");
  assert.equal(rows.length, 0);
});

test("an email can only be used once, and a failed sign-up leaves nothing behind", async () => {
  await client.post("/auth/signup", individual());
  const other = server.createClient();
  const again = await other.post(
    "/auth/signup",
    company({ email: "VENDOR@example.com" })
  );
  assert.equal(again.status, 409);
  assert.equal(again.body.field, "email");
  assert.equal((await other.get("/auth/me")).body.user, null);
  const { rows } = await server.pool.query("select 1 from accounts");
  assert.equal(rows.length, 1);
});

test("a wrong password and an unknown login are refused in the same way", async () => {
  await client.post("/auth/signup", individual());
  const visitor = server.createClient();
  const wrongPassword = await visitor.post("/auth/login", {
    login: "vendor@example.com",
    password: "wrong",
  });
  const unknown = await visitor.post("/auth/login", {
    login: "nobody@example.com",
    password: "wrong",
  });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(unknown, wrongPassword);
});

test("passwords are not stored in readable form", async () => {
  await client.post("/auth/signup", individual());
  const { rows } = await server.pool.query("select password_hash from users");
  assert.ok(!rows[0].password_hash.includes("correct horse"));
});

test("changing a password signs out other devices", async () => {
  await client.post("/auth/signup", individual());
  const otherDevice = server.createClient();
  await otherDevice.post("/auth/login", {
    login: "vendor@example.com",
    password: "correct horse",
  });

  const refused = await client.post("/auth/change-password", {
    currentPassword: "wrong",
    password: "a new password",
    confirmPassword: "a new password",
  });
  assert.equal(refused.body.field, "currentPassword");

  const changed = await client.post("/auth/change-password", {
    currentPassword: "correct horse",
    password: "a new password",
    confirmPassword: "a new password",
  });
  assert.equal(changed.status, 200);
  assert.ok((await client.get("/auth/me")).body.user);
  assert.equal((await otherDevice.get("/auth/me")).body.user, null);
});

test("repeated wrong passwords are blocked", async () => {
  let status;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    ({ status } = await client.post("/auth/login", { login: "x", password: "y" }));
  }
  assert.equal(status, 429);
});
