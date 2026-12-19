import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { company, individual, startTestServer } from "./helpers.js";

let server;
let admin;
before(async () => {
  server = await startTestServer();
});
beforeEach(async () => {
  await server.pool.query("truncate attempts, accounts cascade");
  admin = server.createClient();
  await admin.post("/auth/signup", company());
});
after(() => server.stop());

const signInStaff = async (login, password) => {
  const staff = server.createClient();
  const response = await staff.post("/auth/login", { login, password });
  return { staff, response };
};

test("the admin adds a staff member, who must choose a new password", async () => {
  const added = await admin.post("/team", { username: "Sam" });
  assert.equal(added.status, 201);
  assert.equal(added.body.member.login, "sam@example-trading");

  const { temporaryPassword } = added.body;
  const { staff, response } = await signInStaff("sam@example-trading", temporaryPassword);
  assert.equal(response.body.user.mustChangePassword, true);
  assert.equal((await staff.get("/team")).status, 403);

  const changed = await staff.post("/auth/change-password", {
    currentPassword: temporaryPassword,
    password: "my own password",
    confirmPassword: "my own password",
  });
  assert.equal(changed.body.user.mustChangePassword, false);
  assert.equal(
    (await signInStaff("sam@example-trading", temporaryPassword)).response.status,
    401
  );
});

test("usernames must be valid and unique within the company", async () => {
  assert.equal((await admin.post("/team", { username: "sam smith" })).status, 400);
  assert.equal((await admin.post("/team", { username: "a@b" })).status, 400);
  await admin.post("/team", { username: "sam" });
  assert.equal((await admin.post("/team", { username: "SAM" })).status, 409);
});

test("only a company admin can see or change the team", async () => {
  const visitor = server.createClient();
  assert.equal((await visitor.get("/team")).status, 401);

  const vendor = server.createClient();
  await vendor.post("/auth/signup", individual());
  assert.equal((await vendor.get("/team")).status, 403);
  assert.equal((await vendor.post("/team", { username: "sam" })).status, 403);
});

test("resetting a password signs the staff member out", async () => {
  const added = await admin.post("/team", { username: "sam" });
  const { staff } = await signInStaff("sam@example-trading", added.body.temporaryPassword);
  const reset = await admin.post(`/team/${added.body.member.id}/reset-password`);
  assert.equal(reset.status, 200);
  assert.equal((await staff.get("/auth/me")).body.user, null);
  const { response } = await signInStaff("sam@example-trading", reset.body.temporaryPassword);
  assert.equal(response.status, 200);
});

test("one company cannot see or reset another company's staff", async () => {
  const added = await admin.post("/team", { username: "sam" });
  const other = server.createClient();
  await other.post("/auth/signup", company({ email: "other@example.com" }));
  const reset = await other.post(`/team/${added.body.member.id}/reset-password`);
  assert.equal(reset.status, 404);
  assert.equal((await other.post("/team/abc/reset-password")).status, 404);
  const { members } = (await other.get("/team")).body;
  assert.deepEqual(members.map((member) => member.login), ["other@example.com"]);
});
