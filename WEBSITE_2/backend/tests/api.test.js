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
const { classifyIntent, recalculateCompanyIntent } = require("../services/intentScoringService");

const TEST_DB = "mongodb://127.0.0.1:27017/marketpulse_test";

let adminToken = "";
let repToken = "";
let rep2Token = "";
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

test("1. Registration validation, duplicate check, and privilege-escalation prevention", async () => {
  const invalidRes = await request(app).post("/api/auth/register").send({
    name: "A",
    email: "not-an-email",
    password: "123"
  });
  assert.equal(invalidRes.status, 400);
  assert.equal(invalidRes.body.success, false);

  // Attempting to self-assign admin role during public registration must still yield sales_rep
  const repRes = await request(app).post("/api/auth/register").send({
    name: "Test Sales Rep",
    email: "rep.test@marketpulse.dev",
    password: "Password@123",
    role: "admin"
  });
  assert.equal(repRes.status, 201);
  assert.ok(repRes.body.token);
  assert.equal(repRes.body.user.role, "sales_rep");
  assert.equal(repRes.body.user.password, undefined);
  repToken = repRes.body.token;
  repId = repRes.body.user._id;

  const dupEmailRes = await request(app).post("/api/auth/register").send({
    name: "Dup Rep",
    email: "rep.test@marketpulse.dev",
    password: "Password@123"
  });
  assert.equal(dupEmailRes.status, 409);

  const rep2Res = await request(app).post("/api/auth/register").send({
    name: "Second Sales Rep",
    email: "rep2.test@marketpulse.dev",
    password: "Password@123"
  });
  assert.equal(rep2Res.status, 201);
  rep2Token = rep2Res.body.token;
});

test("2. Login with correct & incorrect credentials + Admin provisioning Marketing Manager", async () => {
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

  // Admin creates marketing_manager via /api/users
  const createMkt = await request(app)
    .post("/api/users")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "Test Marketing Mgr",
      email: "mkt.test@marketpulse.dev",
      password: "Password@123",
      role: "marketing_manager"
    });
  assert.equal(createMkt.status, 201);

  const mktLogin = await request(app).post("/api/auth/login").send({
    email: "mkt.test@marketpulse.dev",
    password: "Password@123"
  });
  assert.equal(mktLogin.status, 200);
  marketingToken = mktLogin.body.token;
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

test("5. Company creation, modification, ObjectId validation, search & cross-rep isolation", async () => {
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

  // Cross-rep isolation: rep2 cannot view or update rep1's assigned company
  const rep2View = await request(app)
    .get(`/api/companies/${companyId}`)
    .set("Authorization", `Bearer ${rep2Token}`);
  assert.equal(rep2View.status, 403);

  const rep2Edit = await request(app)
    .put(`/api/companies/${companyId}`)
    .set("Authorization", `Bearer ${rep2Token}`)
    .send({ employeeCount: 999 });
  assert.equal(rep2Edit.status, 403);
});

test("6. Contact and lead management across stages, notes & cross-rep isolation", async () => {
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

  const rep2ContactCreate = await request(app)
    .post("/api/contacts")
    .set("Authorization", `Bearer ${rep2Token}`)
    .send({
      firstName: "Blocked",
      lastName: "Contact",
      email: "blocked@example.com",
      designation: "Manager",
      companyId
    });
  assert.equal(rep2ContactCreate.status, 403);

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

  const rep2LeadUpdate = await request(app)
    .put(`/api/leads/${leadId}`)
    .set("Authorization", `Bearer ${rep2Token}`)
    .send({ status: "Lost" });
  assert.equal(rep2LeadUpdate.status, 403);

  const noteRes = await request(app)
    .post(`/api/leads/${leadId}/notes`)
    .set("Authorization", `Bearer ${repToken}`)
    .send({ text: "Shared Jewellery ERP pricing deck." });
  assert.equal(noteRes.status, 201);
  assert.equal(noteRes.body.notes.length, 1);
});

test("7 & 8. Activity recording, idempotencyKey & session dedupe, boundaries, and 80-pt Intent Score", async () => {
  assert.equal(classifyIntent(0), "Low Intent");
  assert.equal(classifyIntent(39), "Low Intent");
  assert.equal(classifyIntent(40), "Medium Intent");
  assert.equal(classifyIntent(69), "Medium Intent");
  assert.equal(classifyIntent(70), "High Intent");
  assert.equal(classifyIntent(100), "High Intent");

  const events = [
    { eventType: "homepage_visit", visitedPage: "/", sessionId: "s1", idempotencyKey: "k1" },
    { eventType: "product_visit", visitedPage: "/products", sessionId: "s1", idempotencyKey: "k2" },
    { eventType: "pricing_visit", visitedPage: "/pricing", sessionId: "s1", idempotencyKey: "k3" },
    { eventType: "brochure_download", visitedPage: "/brochure.pdf", sessionId: "s1", idempotencyKey: "k4" },
    { eventType: "contact_submission", visitedPage: "/contact", sessionId: "s1", idempotencyKey: "k5" }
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

  // Duplicate idempotencyKey even with a different sessionId must be blocked
  const keyDupRes = await request(app)
    .post("/api/activities")
    .send({
      companyId,
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "s_retry",
      idempotencyKey: "k3"
    });
  assert.equal(keyDupRes.status, 200);
  assert.equal(keyDupRes.body.duplicatePrevented, true);

  // Duplicate event in same session without idempotencyKey must also be blocked
  const dupRes = await request(app)
    .post("/api/activities")
    .send({ companyId, eventType: "pricing_visit", visitedPage: "/pricing", sessionId: "s1" });
  assert.equal(dupRes.status, 200);
  assert.equal(dupRes.body.duplicatePrevented, true);

  // Legitimate repeat event in new session increases score & caps at 100
  const extra1 = await request(app)
    .post("/api/activities")
    .send({ companyId, eventType: "contact_submission", visitedPage: "/contact", sessionId: "s2", idempotencyKey: "k6" });
  assert.equal(extra1.status, 201);
  assert.equal(extra1.body.scoring.intentScore, 100);

  // Role scoping on GET /api/activities: rep2 sees 0 activities for rep1's company
  const rep2Acts = await request(app)
    .get("/api/activities")
    .set("Authorization", `Bearer ${rep2Token}`);
  assert.equal(rep2Acts.status, 200);
  assert.equal(rep2Acts.body.activities.length, 0);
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

  const campEditRes = await request(app)
    .put(`/api/campaigns/${campaignId}`)
    .set("Authorization", `Bearer ${marketingToken}`)
    .send({ description: "Updated Jewellery ERP India ABM campaign" });
  assert.equal(campEditRes.status, 200);
  assert.equal(campEditRes.body.campaign.description, "Updated Jewellery ERP India ABM campaign");

  const demoCompaniesRes = await request(app).get("/api/activities/demo-companies");
  assert.equal(demoCompaniesRes.status, 200);
  assert.equal(demoCompaniesRes.body.companies.length, 1);
  assert.equal(demoCompaniesRes.body.companies[0].annualRevenue, undefined);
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

test("11 & 12. Task creation/completion, persisted notifications, and profile/password change", async () => {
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

  // Past-due pending task automatically transitions to Overdue on GET /api/tasks
  const overdueTaskRes = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${repToken}`)
    .send({
      title: "Overdue follow-up check",
      companyId,
      dueDate: new Date(Date.now() - 86400000).toISOString(),
      status: "Pending"
    });
  assert.equal(overdueTaskRes.status, 201);

  const listTasksRes = await request(app)
    .get("/api/tasks?filter=pending_or_overdue")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(listTasksRes.status, 200);
  assert.ok(listTasksRes.body.tasks.some((t) => t._id === overdueTaskRes.body.task._id && t.status === "Overdue"));

  const notifRes = await request(app)
    .get("/api/notifications")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.body.notifications.length >= 3);

  const readAllRes = await request(app)
    .put("/api/notifications/read-all")
    .set("Authorization", `Bearer ${repToken}`);
  assert.equal(readAllRes.status, 200);

  // Profile & password change
  const profRes = await request(app)
    .put("/api/auth/profile")
    .set("Authorization", `Bearer ${repToken}`)
    .send({ department: "Enterprise Jewellery ERP" });
  assert.equal(profRes.status, 200);
  assert.equal(profRes.body.user.department, "Enterprise Jewellery ERP");

  const pwdRes = await request(app)
    .put("/api/auth/change-password")
    .set("Authorization", `Bearer ${repToken}`)
    .send({ currentPassword: "Password@123", newPassword: "NewPassword@123" });
  assert.equal(pwdRes.status, 200);
});

test("13. Optional AI endpoints grounded in MongoDB records", async () => {
  const nlRes = await request(app)
    .post("/api/ai/nl-search")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ query: "Show me jewellery companies in Mumbai with high buying intent" });
  assert.equal(nlRes.status, 200);
  assert.equal(nlRes.body.extractedFilters.industry, "Jewellery");
  assert.equal(nlRes.body.extractedFilters.location, "Mumbai");
  assert.equal(nlRes.body.extractedFilters.intentTier, "High Intent");
  assert.equal(nlRes.body.results.length, 1);

  const sumRes = await request(app)
    .get(`/api/ai/account-summary/${companyId}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(sumRes.status, 200);
  assert.ok(sumRes.body.summary.includes("ABC Jewellery"));

  // Cross-rep isolation on AI endpoints
  const rep2SumRes = await request(app)
    .get(`/api/ai/account-summary/${companyId}`)
    .set("Authorization", `Bearer ${rep2Token}`);
  assert.equal(rep2SumRes.status, 403);

  const rep2NlRes = await request(app)
    .post("/api/ai/nl-search")
    .set("Authorization", `Bearer ${rep2Token}`)
    .send({ query: "Show me jewellery companies in Mumbai with high buying intent" });
  assert.equal(rep2NlRes.status, 200);
  assert.equal(rep2NlRes.body.results.length, 0);

  // Confirm company archival works cleanly
  const archiveRes = await request(app)
    .delete(`/api/companies/${companyId}?archive=true`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(archiveRes.status, 200);
  assert.equal(archiveRes.body.company.isArchived, true);

  // Confirm permanent delete cleans up CampaignAccount join links
  const tempCo = await request(app)
    .post("/api/companies")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ companyName: "Temp Co", industry: "Jewellery", location: "India", companySize: "Medium" });
  assert.equal(tempCo.status, 201);
  await CampaignAccount.create({ campaignId, companyId: tempCo.body.company._id });
  const delCo = await request(app)
    .delete(`/api/companies/${tempCo.body.company._id}`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(delCo.status, 200);
  const orphanLinks = await CampaignAccount.countDocuments({ companyId: tempCo.body.company._id });
  assert.equal(orphanLinks, 0);

  assert.ok(adminId && campaignId);
});


test("Regression: representatives cannot create cross-account leads or tasks, or reassign leads", async () => {
  const blockedLead = await request(app).post("/api/leads").set("Authorization", `Bearer ${rep2Token}`).send({ title: "Forbidden", companyId });
  assert.equal(blockedLead.status, 403);
  const blockedAssignment = await request(app).put(`/api/leads/${leadId}`).set("Authorization", `Bearer ${repToken}`).send({ assignedTo: adminId });
  assert.equal(blockedAssignment.status, 403);
  const blockedTask = await request(app).post("/api/tasks").set("Authorization", `Bearer ${rep2Token}`).send({ title: "Forbidden", companyId, dueDate: new Date(Date.now() + 86400000).toISOString() });
  assert.equal(blockedTask.status, 403);
  const blockedTaskAssignment = await request(app).post("/api/tasks").set("Authorization", `Bearer ${repToken}`).send({ title: "Forbidden", assignedTo: adminId, dueDate: new Date(Date.now() + 86400000).toISOString() });
  assert.equal(blockedTaskAssignment.status, 403);
});


test("Regression: simultaneous tracker retries with one key are acknowledged once", async () => {
  await Activity.init();
  const payload = { eventType: "homepage_visit", visitedPage: "/", sessionId: "parallel-retry", idempotencyKey: "parallel-retry-key" };
  const responses = await Promise.all(Array.from({ length: 5 }, () => request(app).post("/api/activities").send(payload)));
  assert.equal(responses.filter(r => r.status === 201).length, 1);
  assert.equal(responses.filter(r => r.status === 200 && r.body.duplicatePrevented === true).length, 4);
  assert.equal(await Activity.countDocuments({ idempotencyKey: payload.idempotencyKey }), 1);
});


test("Regression: intent recalculation repairs stale stored scores and aligns advanced signals", async () => {
  await Company.updateOne({ _id: companyId }, { $set: { intentScore: 0, intentClassification: "Low Intent" } });
  const result = await recalculateCompanyIntent(companyId);
  const stored = await Company.findById(companyId).lean();
  assert.equal(stored.intentScore, result.intentScore);
  assert.equal(stored.intentClassification, result.intentClassification);
  await Company.updateOne({ _id: companyId }, { $set: { intentScore: 0, intentClassification: "Low Intent" } });
  const detail = await request(app).get(`/api/companies/${companyId}`).set("Authorization", `Bearer ${adminToken}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.advancedSignals.baseIntentScore, detail.body.company.intentScore);
  assert.equal(detail.body.company.intentScore, result.intentScore);
});


test("Regression: invalid CRM references and malformed AI inputs are rejected", async () => {
  const missing = new mongoose.Types.ObjectId().toString();
  const company = await request(app).post("/api/companies").set("Authorization", `Bearer ${adminToken}`).send({ companyName: "Invalid assignment", industry: "Jewellery", location: "India", assignedTo: missing });
  assert.equal(company.status, 400);
  const task = await request(app).post("/api/tasks").set("Authorization", `Bearer ${adminToken}`).send({ title: "Invalid reference", companyId: missing, dueDate: new Date().toISOString() });
  assert.equal(task.status, 400);
  const ai = await request(app).post("/api/ai/assistant").set("Authorization", `Bearer ${adminToken}`).send({ question: 123 });
  assert.equal(ai.status, 400);
});
