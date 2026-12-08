process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_marketpulse_secret_123456";

const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const connectDB = require("../config/db");
const User = require("../models/User");
const Company = require("../models/Company");
const Contact = require("../models/Contact");
const Lead = require("../models/Lead");
const Activity = require("../models/Activity");
const Campaign = require("../models/Campaign");
const CampaignAccount = require("../models/CampaignAccount");
const Task = require("../models/Task");
const Notification = require("../models/Notification");

const TEST_DB = "mongodb://127.0.0.1:27017/marketpulse_test";

let adminToken = "";
let repToken = "";
let marketingToken = "";
let adminId = "";
let repId = "";
let companyId = "";
let contactId = "";
let leadId = "";
let campaignId = "";
let taskId = "";

test.before(async () => {
  await connectDB(TEST_DB);
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Contact.deleteMany({}),
    Lead.deleteMany({}),
    Activity.deleteMany({}),
    Campaign.deleteMany({}),
    CampaignAccount.deleteMany({}),
    Task.deleteMany({}),
    Notification.deleteMany({})
  ]);

  const admin = await User.create({
    name: "Test Admin",
    email: "admin.test@marketpulse.dev",
    password: "Password@123",
    role: "admin"
  });
  adminId = String(admin._id);
});

test.after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

test("1. Registration with valid & invalid info", async () => {
  const invalidRes = await request(app).post("/api/auth/register").send({
    name: "A",
    email: "not-an-email",
    password: "123"
  });
  assert.equal(invalidRes.status, 400);
  assert.equal(invalidRes.body.success, false);

  const repRes = await request(app).post("/api/auth/register").send({
    name: "Test Sales Rep",
    email: "rep.test@marketpulse.dev",
    password: "Password@123",
    role: "sales_rep"
  });
  assert.equal(repRes.status, 201);
  assert.ok(repRes.body.token);
  assert.equal(repRes.body.user.role, "sales_rep");
  assert.equal(repRes.body.user.password, undefined);
  repToken = repRes.body.token;
  repId = repRes.body.user._id;

  const mktRes = await request(app).post("/api/auth/register").send({
    name: "Test Marketing Mgr",
    email: "mkt.test@marketpulse.dev",
    password: "Password@123",
    role: "marketing_manager"
  });
  assert.equal(mktRes.status, 201);
  marketingToken = mktRes.body.token;
});

test("2. Login with correct & incorrect credentials", async () => {
  const badRes = await request(app).post("/api/auth/login").send({
    email: "admin.test@marketpulse.dev",
    password: "WrongPassword"
  });
  assert.equal(badRes.status, 401);

  const okRes = await request(app).post("/api/auth/login").send({
    email: "admin.test@marketpulse.dev",
    password: "Password@123"
  });
  assert.equal(okRes.status, 200);
  assert.ok(okRes.body.token);
  adminToken = okRes.body.token;
});

test("3. Unauthorized API access is blocked (401)", async () => {
  const res = await request(app).get("/api/companies");
  assert.equal(res.status, 401);
});

test("4. Role-based permissions enforcement (403)", async () => {
  const repUsersRes = await request(app)
    .get("/api/users")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(repUsersRes.status, 403);

  const mktCreateCompany = await request(app)
    .post("/api/companies")
    .set("Authorization", `Bearer ${marketingToken}`)
    .send({ companyName: "Blocked Co", industry: "Jewellery", location: "Mumbai" });
  assert.equal(mktCreateCompany.status, 403);

  const repCampaignCreate = await request(app)
    .post("/api/campaigns")
    .set("Authorization", `Bearer ${repToken}`)
    .send({
      campaignName: "Blocked",
      description: "Desc",
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString()
    });
  assert.equal(repCampaignCreate.status, 403);
});

test("5. Company creation, modification, ObjectId validation & search", async () => {
  const createRes = await request(app)
    .post("/api/companies")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      companyName: "ABC Jewellery",
      website: "https://abcjewellery.example.com",
      industry: "Jewellery",
      location: "Mumbai, India",
      employeeCount: 150,
      annualRevenue: 40000000,
      companySize: "Medium",
      status: "Prospect",
      assignedTo: repId
    });
  assert.equal(createRes.status, 201);
  companyId = createRes.body.company._id;

  const updateRes = await request(app)
    .put(`/api/companies/${companyId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ employeeCount: 185 });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.company.employeeCount, 185);

  const badIdRes = await request(app)
    .get("/api/companies/not-a-valid-objectid")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(badIdRes.status, 400);

  const listRes = await request(app)
    .get("/api/companies?search=ABC&industry=Jewellery")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.companies.length, 1);
});

test("6. Contact and lead management across stages & notes", async () => {
  const cRes = await request(app)
    .post("/api/contacts")
    .set("Authorization", `Bearer ${repToken}`)
    .send({
      firstName: "Rahul",
      lastName: "Sharma",
      email: "rahul@abcjewellery.example.com",
      phone: "9999999999",
      designation: "CEO",
      companyId
    });
  assert.equal(cRes.status, 201);
  contactId = cRes.body.contact._id;

  const lRes = await request(app)
    .post("/api/leads")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      title: "ABC Jewellery ERP Suite",
      companyId,
      contactId,
      assignedTo: repId,
      status: "New",
      estimatedValue: 45000
    });
  assert.equal(lRes.status, 201);
  leadId = lRes.body.lead._id;

  const stageRes = await request(app)
    .put(`/api/leads/${leadId}`)
    .set("Authorization", `Bearer ${repToken}`)
    .send({ status: "Proposal" });
  assert.equal(stageRes.status, 200);
  assert.equal(stageRes.body.lead.status, "Proposal");

  const noteRes = await request(app)
    .post(`/api/leads/${leadId}/notes`)
    .set("Authorization", `Bearer ${repToken}`)
    .send({ text: "Shared Jewellery ERP pricing deck." });
  assert.equal(noteRes.status, 201);
  assert.equal(noteRes.body.notes.length, 1);
});

test("7 & 8. Activity recording, duplicate guard, and 80-pt Intent Score calculation", async () => {
  const events = [
    { eventType: "homepage_visit", visitedPage: "/", sessionId: "s1" },
    { eventType: "product_visit", visitedPage: "/products", sessionId: "s1" },
    { eventType: "pricing_visit", visitedPage: "/pricing", sessionId: "s1" },
    { eventType: "brochure_download", visitedPage: "/brochure.pdf", sessionId: "s1" },
    { eventType: "contact_submission", visitedPage: "/contact", sessionId: "s1" }
  ];

  let lastRes;
  for (const ev of events) {
    lastRes = await request(app)
      .post("/api/activities")
      .send({ companyId, ...ev });
    assert.equal(lastRes.status, 201);
  }

  assert.equal(lastRes.body.scoring.intentScore, 80);
  assert.equal(lastRes.body.scoring.intentClassification, "High Intent");

  // Duplicate event in same session must be blocked
  const dupRes = await request(app)
    .post("/api/activities")
    .send({ companyId, eventType: "pricing_visit", visitedPage: "/pricing", sessionId: "s1" });
  assert.equal(dupRes.status, 200);
  assert.equal(dupRes.body.duplicatePrevented, true);

  // Additional activity in new session increases score & caps at 100
  const extra1 = await request(app)
    .post("/api/activities")
    .send({ companyId, eventType: "contact_submission", visitedPage: "/contact", sessionId: "s2" });
  assert.equal(extra1.status, 201);
  assert.equal(extra1.body.scoring.intentScore, 100);
});

test("9. Campaign creation, audience filtering, and analytics", async () => {
  const previewRes = await request(app)
    .post("/api/campaigns/preview-audience")
    .set("Authorization", `Bearer ${marketingToken}`)
    .send({
      targetIndustry: "Jewellery",
      targetLocation: "India",
      minIntentScore: 60,
      targetSizes: ["Medium", "Large"]
    });
  assert.equal(previewRes.status, 200);
  assert.equal(previewRes.body.count, 1);

  const campRes = await request(app)
    .post("/api/campaigns")
    .set("Authorization", `Bearer ${marketingToken}`)
    .send({
      campaignName: "Jewellery ERP India",
      description: "Promote Jewellery ERP to high-intent Indian accounts",
      targetIndustry: "Jewellery",
      targetLocation: "India",
      minIntentScore: 60,
      targetSizes: ["Medium", "Large"],
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000 * 14).toISOString(),
      status: "Active",
      targetAccountGoal: 1
    });
  assert.equal(campRes.status, 201);
  campaignId = campRes.body.campaign._id;
  assert.equal(campRes.body.campaign.analytics.totalTargetedCompanies, 1);
  assert.equal(campRes.body.campaign.analytics.totalContactsTargeted, 1);
});

test("10. Dashboard analytics endpoint returns 8 KPIs and 6 charts", async () => {
  const res = await request(app)
    .get("/api/analytics/dashboard")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.metrics.totalCompanies, 1);
  assert.equal(res.body.metrics.highIntentAccounts, 1);
  assert.equal(res.body.metrics.activeCampaigns, 1);
  assert.equal(res.body.charts.leadsByStatus.length, 7);
  assert.ok(Array.isArray(res.body.charts.companiesByIndustry));
  assert.ok(Array.isArray(res.body.charts.monthlyLeadGeneration));
  assert.ok(Array.isArray(res.body.charts.campaignPerformance));
  assert.ok(Array.isArray(res.body.charts.highIntentCompanies));
  assert.ok(Array.isArray(res.body.charts.salesRepPerformance));
});

test("11 & 12. Task creation/completion and persisted notifications", async () => {
  const tRes = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${repToken}`)
    .send({
      title: "Call Rahul Sharma",
      companyId,
      leadId,
      dueDate: new Date(Date.now() + 3600000 * 4).toISOString(),
      status: "Pending"
    });
  assert.equal(tRes.status, 201);
  taskId = tRes.body.task._id;

  const doneRes = await request(app)
    .put(`/api/tasks/${taskId}`)
    .set("Authorization", `Bearer ${repToken}`)
    .send({ status: "Completed" });
  assert.equal(doneRes.status, 200);
  assert.equal(doneRes.body.task.status, "Completed");

  const notifRes = await request(app)
    .get("/api/notifications")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.body.notifications.length >= 3);

  const readAllRes = await request(app)
    .put("/api/notifications/read-all")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(readAllRes.status, 200);

  // Confirm company archival works cleanly
  const archiveRes = await request(app)
    .delete(`/api/companies/${companyId}?archive=true`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(archiveRes.status, 200);
  assert.equal(archiveRes.body.company.isArchived, true);
  assert.ok(adminId && campaignId);
});
