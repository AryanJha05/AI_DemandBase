const connectDB = require("./config/db");
const User = require("./models/User");
const Company = require("./models/Company");
const Contact = require("./models/Contact");
const Lead = require("./models/Lead");
const Activity = require("./models/Activity");
const Campaign = require("./models/Campaign");
const CampaignAccount = require("./models/CampaignAccount");
const Task = require("./models/Task");
const Notification = require("./models/Notification");
const { recalculateCompanyIntent } = require("./services/intentScoringService");
const { syncCampaignAccounts } = require("./services/campaignService");
const { ROLES, SCORING_RULES } = require("./utils/constants");

async function seed() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PROD_SEED !== "true") {
    throw new Error("Refusing to wipe and seed database when NODE_ENV=production.");
  }
  await connectDB();
  console.log("Connected to MongoDB. Clearing existing MarketPulse collections...");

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

  const users = await User.create([
    {
      name: "Arjun Kapoor",
      email: "admin@marketpulse.dev",
      password: "Password@123",
      role: ROLES.ADMIN,
      department: "Platform Administration",
      phone: "+91-98200-11001"
    },
    {
      name: "Meenakshi Iyer",
      email: "salesmanager@marketpulse.dev",
      password: "Password@123",
      role: ROLES.SALES_MANAGER,
      department: "Enterprise Sales",
      phone: "+91-98200-11002"
    },
    {
      name: "Ananya Rao",
      email: "salesrep@marketpulse.dev",
      password: "Password@123",
      role: ROLES.SALES_REP,
      department: "Jewellery ERP Sales",
      phone: "+91-98200-11003"
    },
    {
      name: "Rohan Deshmukh",
      email: "marketing@marketpulse.dev",
      password: "Password@123",
      role: ROLES.MARKETING_MANAGER,
      department: "ABM & Growth",
      phone: "+91-98200-11004"
    }
  ]);

  const [admin, salesManager, salesRep, marketingManager] = users;

  const companies = await Company.create([
    {
      companyName: "ABC Jewellery",
      website: "https://abcjewellery.example.com",
      industry: "Jewellery",
      location: "Mumbai, India",
      employeeCount: 185,
      annualRevenue: 45000000,
      companySize: "Medium",
      status: "Prospect",
      assignedTo: salesRep._id
    },
    {
      companyName: "Suvarna Gold Exports",
      website: "https://suvarnagold.example.com",
      industry: "Jewellery",
      location: "Jaipur, India",
      employeeCount: 420,
      annualRevenue: 110000000,
      companySize: "Large",
      status: "Prospect",
      assignedTo: salesRep._id
    },
    {
      companyName: "Kiran Ornaments Pvt Ltd",
      website: "https://kiranornaments.example.com",
      industry: "Jewellery",
      location: "Surat, India",
      employeeCount: 95,
      annualRevenue: 18000000,
      companySize: "Medium",
      status: "Prospect",
      assignedTo: salesRep._id
    },
    {
      companyName: "Deccan Retail Jewels",
      website: "https://deccanjewels.example.com",
      industry: "Jewellery",
      location: "Hyderabad, India",
      employeeCount: 28,
      annualRevenue: 6500000,
      companySize: "Small",
      status: "Customer",
      assignedTo: salesManager._id
    },
    {
      companyName: "Rajwada Heritage Jewellers",
      website: "https://rajwadaheritage.example.com",
      industry: "Jewellery",
      location: "Ahmedabad, India",
      employeeCount: 310,
      annualRevenue: 82000000,
      companySize: "Large",
      status: "Prospect",
      assignedTo: salesRep._id
    },
    {
      companyName: "Al-Noor Diamond House",
      website: "https://alnoordiamonds.example.com",
      industry: "Diamond Trading",
      location: "Dubai, UAE",
      employeeCount: 240,
      annualRevenue: 95000000,
      companySize: "Large",
      status: "Prospect",
      assignedTo: salesManager._id
    }
  ]);

  const [abc, suvarna, kiran, deccan, rajwada, alnoor] = companies;

  const contacts = await Contact.create([
    {
      firstName: "Rahul",
      lastName: "Sharma",
      email: "rahul.sharma@abcjewellery.example.com",
      phone: "+91-98111-22331",
      designation: "CEO",
      companyId: abc._id
    },
    {
      firstName: "Amit",
      lastName: "Verma",
      email: "amit.verma@abcjewellery.example.com",
      phone: "+91-98111-22332",
      designation: "Marketing Manager",
      companyId: abc._id
    },
    {
      firstName: "Priya",
      lastName: "Patel",
      email: "priya.patel@abcjewellery.example.com",
      phone: "+91-98111-22333",
      designation: "IT Manager",
      companyId: abc._id
    },
    {
      firstName: "Neha",
      lastName: "Kulkarni",
      email: "neha@suvarnagold.example.com",
      phone: "+91-98222-44110",
      designation: "Operations Head",
      companyId: suvarna._id
    },
    {
      firstName: "Suresh",
      lastName: "Desai",
      email: "suresh@kiranornaments.example.com",
      phone: "+91-98333-55110",
      designation: "Managing Partner",
      companyId: kiran._id
    },
    {
      firstName: "Meera",
      lastName: "Reddy",
      email: "meera@deccanjewels.example.com",
      phone: "+91-98444-66110",
      designation: "Store Director",
      companyId: deccan._id
    },
    {
      firstName: "Vikram",
      lastName: "Parekh",
      email: "vikram@rajwadaheritage.example.com",
      phone: "+91-98555-77110",
      designation: "VP Retail Systems",
      companyId: rajwada._id
    },
    {
      firstName: "Tariq",
      lastName: "Al-Mansoor",
      email: "tariq@alnoordiamonds.example.com",
      phone: "+971-50-8811220",
      designation: "Procurement VP",
      companyId: alnoor._id
    }
  ]);

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

  // ABC Jewellery activities matching exact Module 5 80-point High Intent example
  await Activity.create([
    {
      companyId: abc._id,
      visitorId: "vis_abc_01",
      eventType: "homepage_visit",
      visitedPage: "/",
      sessionId: "sess_abc_seed",
      pointsAwarded: SCORING_RULES.homepage_visit.points,
      occurredAt: hoursAgo(26)
    },
    {
      companyId: abc._id,
      visitorId: "vis_abc_01",
      eventType: "product_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_abc_seed",
      pointsAwarded: SCORING_RULES.product_visit.points,
      occurredAt: hoursAgo(25)
    },
    {
      companyId: abc._id,
      visitorId: "vis_abc_01",
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "sess_abc_seed",
      pointsAwarded: SCORING_RULES.pricing_visit.points,
      occurredAt: hoursAgo(24)
    },
    {
      companyId: abc._id,
      visitorId: "vis_abc_01",
      eventType: "brochure_download",
      visitedPage: "/resources/erp-brochure.pdf",
      sessionId: "sess_abc_seed",
      pointsAwarded: SCORING_RULES.brochure_download.points,
      occurredAt: hoursAgo(23)
    },
    {
      companyId: abc._id,
      visitorId: "vis_abc_01",
      eventType: "contact_submission",
      visitedPage: "/contact",
      sessionId: "sess_abc_seed",
      pointsAwarded: SCORING_RULES.contact_submission.points,
      occurredAt: hoursAgo(22)
    },
    // Suvarna Gold Exports (60 pts -> Medium Intent)
    {
      companyId: suvarna._id,
      visitorId: "vis_suv_01",
      eventType: "homepage_visit",
      visitedPage: "/",
      sessionId: "sess_suv_seed",
      pointsAwarded: SCORING_RULES.homepage_visit.points,
      occurredAt: hoursAgo(48)
    },
    {
      companyId: suvarna._id,
      visitorId: "vis_suv_01",
      eventType: "product_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_suv_seed",
      pointsAwarded: SCORING_RULES.product_visit.points,
      occurredAt: hoursAgo(47)
    },
    {
      companyId: suvarna._id,
      visitorId: "vis_suv_01",
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "sess_suv_seed",
      pointsAwarded: SCORING_RULES.pricing_visit.points,
      occurredAt: hoursAgo(46)
    },
    {
      companyId: suvarna._id,
      visitorId: "vis_suv_01",
      eventType: "brochure_download",
      visitedPage: "/resources/erp-brochure.pdf",
      sessionId: "sess_suv_seed",
      pointsAwarded: SCORING_RULES.brochure_download.points,
      occurredAt: hoursAgo(45)
    },
    {
      companyId: suvarna._id,
      visitorId: "vis_suv_01",
      eventType: "repeated_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_suv_seed_2",
      pointsAwarded: SCORING_RULES.repeated_visit.points,
      occurredAt: hoursAgo(12)
    },
    // Kiran Ornaments (45 pts -> Medium Intent)
    {
      companyId: kiran._id,
      visitorId: "vis_kir_01",
      eventType: "homepage_visit",
      visitedPage: "/",
      sessionId: "sess_kir_seed",
      pointsAwarded: SCORING_RULES.homepage_visit.points,
      occurredAt: hoursAgo(72)
    },
    {
      companyId: kiran._id,
      visitorId: "vis_kir_01",
      eventType: "product_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_kir_seed",
      pointsAwarded: SCORING_RULES.product_visit.points,
      occurredAt: hoursAgo(71)
    },
    {
      companyId: kiran._id,
      visitorId: "vis_kir_01",
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "sess_kir_seed",
      pointsAwarded: SCORING_RULES.pricing_visit.points,
      occurredAt: hoursAgo(70)
    },
    {
      companyId: kiran._id,
      visitorId: "vis_kir_01",
      eventType: "repeated_visit",
      visitedPage: "/pricing",
      sessionId: "sess_kir_seed_2",
      pointsAwarded: SCORING_RULES.repeated_visit.points,
      occurredAt: hoursAgo(30)
    },
    // Rajwada Heritage Jewellers (75 pts -> High Intent)
    {
      companyId: rajwada._id,
      visitorId: "vis_raj_01",
      eventType: "product_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_raj_seed",
      pointsAwarded: SCORING_RULES.product_visit.points,
      occurredAt: hoursAgo(18)
    },
    {
      companyId: rajwada._id,
      visitorId: "vis_raj_01",
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "sess_raj_seed",
      pointsAwarded: SCORING_RULES.pricing_visit.points,
      occurredAt: hoursAgo(17)
    },
    {
      companyId: rajwada._id,
      visitorId: "vis_raj_01",
      eventType: "brochure_download",
      visitedPage: "/resources/erp-brochure.pdf",
      sessionId: "sess_raj_seed",
      pointsAwarded: SCORING_RULES.brochure_download.points,
      occurredAt: hoursAgo(16)
    },
    {
      companyId: rajwada._id,
      visitorId: "vis_raj_01",
      eventType: "contact_submission",
      visitedPage: "/contact",
      sessionId: "sess_raj_seed",
      pointsAwarded: SCORING_RULES.contact_submission.points,
      occurredAt: hoursAgo(15)
    },
    // Al-Noor Diamond House (40 pts -> Medium Intent)
    {
      companyId: alnoor._id,
      visitorId: "vis_aln_01",
      eventType: "homepage_visit",
      visitedPage: "/",
      sessionId: "sess_aln_seed",
      pointsAwarded: SCORING_RULES.homepage_visit.points,
      occurredAt: hoursAgo(90)
    },
    {
      companyId: alnoor._id,
      visitorId: "vis_aln_01",
      eventType: "pricing_visit",
      visitedPage: "/pricing",
      sessionId: "sess_aln_seed",
      pointsAwarded: SCORING_RULES.pricing_visit.points,
      occurredAt: hoursAgo(89)
    },
    {
      companyId: alnoor._id,
      visitorId: "vis_aln_01",
      eventType: "brochure_download",
      visitedPage: "/resources/erp-brochure.pdf",
      sessionId: "sess_aln_seed",
      pointsAwarded: SCORING_RULES.brochure_download.points,
      occurredAt: hoursAgo(88)
    },
    // Deccan Retail Jewels (15 pts -> Low Intent)
    {
      companyId: deccan._id,
      visitorId: "vis_dec_01",
      eventType: "homepage_visit",
      visitedPage: "/",
      sessionId: "sess_dec_seed",
      pointsAwarded: SCORING_RULES.homepage_visit.points,
      occurredAt: hoursAgo(120)
    },
    {
      companyId: deccan._id,
      visitorId: "vis_dec_01",
      eventType: "product_visit",
      visitedPage: "/products/jewellery-erp",
      sessionId: "sess_dec_seed",
      pointsAwarded: SCORING_RULES.product_visit.points,
      occurredAt: hoursAgo(119)
    }
  ]);

  await Promise.all(companies.map((c) => recalculateCompanyIntent(c._id)));

  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);
  const daysAhead = (d) => new Date(now + d * 24 * 60 * 60 * 1000);

  const leads = await Lead.create([
    {
      title: "ABC Jewellery — Full Jewellery ERP Suite",
      companyId: abc._id,
      contactId: contacts[0]._id,
      assignedTo: salesRep._id,
      status: "Qualified",
      estimatedValue: 42000,
      followUpDate: daysAhead(2),
      source: "Demo Website Enquiry",
      notes: [
        {
          text: "Rahul Sharma requested multi-store inventory & hallmarking compliance walkthrough.",
          author: salesRep._id,
          authorName: salesRep.name
        }
      ],
      createdAt: daysAgo(5)
    },
    {
      title: "Suvarna Gold — Export & Karigar ERP",
      companyId: suvarna._id,
      contactId: contacts[3]._id,
      assignedTo: salesRep._id,
      status: "Proposal",
      estimatedValue: 68000,
      followUpDate: daysAhead(3),
      source: "Outbound ABM",
      notes: [
        {
          text: "Sent enterprise proposal for 4 Jaipur & Mumbai manufacturing units.",
          author: salesRep._id,
          authorName: salesRep.name
        }
      ],
      createdAt: daysAgo(35)
    },
    {
      title: "Kiran Ornaments — Wholesale Billing Module",
      companyId: kiran._id,
      contactId: contacts[4]._id,
      assignedTo: salesRep._id,
      status: "Contacted",
      estimatedValue: 22000,
      followUpDate: daysAhead(1),
      source: "Brochure Download",
      createdAt: daysAgo(18)
    },
    {
      title: "Rajwada Heritage — Retail POS & Inventory",
      companyId: rajwada._id,
      contactId: contacts[6]._id,
      assignedTo: salesRep._id,
      status: "Negotiation",
      estimatedValue: 54000,
      followUpDate: daysAhead(4),
      source: "Demo Website Enquiry",
      createdAt: daysAgo(62)
    },
    {
      title: "Deccan Retail Jewels — Store ERP Rollout",
      companyId: deccan._id,
      contactId: contacts[5]._id,
      assignedTo: salesManager._id,
      status: "Converted",
      estimatedValue: 29000,
      source: "Referral",
      createdAt: daysAgo(95)
    },
    {
      title: "Al-Noor Diamond House — Parcel Tracking ERP",
      companyId: alnoor._id,
      contactId: contacts[7]._id,
      assignedTo: salesManager._id,
      status: "New",
      estimatedValue: 75000,
      followUpDate: daysAhead(5),
      source: "Pricing Page Visit",
      createdAt: daysAgo(10)
    }
  ]);

  const campaign = await Campaign.create({
    campaignName: "Jewellery ERP India High-Intent ABM",
    description:
      "Targeted promotion of SwarnaERP for medium and large Jewellery businesses in India with Intent Score >= 60.",
    targetIndustry: "Jewellery",
    targetLocation: "India",
    minIntentScore: 60,
    targetSizes: ["Medium", "Large"],
    startDate: daysAgo(7),
    endDate: daysAhead(30),
    status: "Active",
    targetAccountGoal: 2,
    createdBy: marketingManager._id
  });

  await syncCampaignAccounts({ campaign });

  await Task.create([
    {
      title: "Conduct Jewellery ERP demo with Rahul Sharma & Priya Patel",
      description: "Walk through bullion rate sync, karigar ledger, and barcode tagging.",
      assignedTo: salesRep._id,
      companyId: abc._id,
      leadId: leads[0]._id,
      dueDate: daysAhead(1),
      status: "Pending"
    },
    {
      title: "Review multi-branch licensing terms with Suvarna Gold",
      description: "Confirm seat count and annual support SLA.",
      assignedTo: salesRep._id,
      companyId: suvarna._id,
      leadId: leads[1]._id,
      dueDate: daysAhead(2),
      status: "In Progress"
    },
    {
      title: "Follow up on Kiran Ornaments pricing enquiry",
      description: "Share Surat customer testimonial and schedule call.",
      assignedTo: salesRep._id,
      companyId: kiran._id,
      leadId: leads[2]._id,
      dueDate: daysAgo(1),
      status: "Overdue"
    },
    {
      title: "Send onboarding checklist to Deccan Retail Jewels",
      description: "Initial store migration completed.",
      assignedTo: salesManager._id,
      companyId: deccan._id,
      leadId: leads[4]._id,
      dueDate: daysAgo(5),
      status: "Completed"
    }
  ]);

  await Notification.create([
    {
      userId: salesRep._id,
      type: "high_intent",
      title: "High-Intent Company Identified",
      message: "ABC Jewellery reached an intent score of 80/100 (High Intent).",
      relatedCompanyId: abc._id
    },
    {
      userId: salesRep._id,
      type: "lead_assigned",
      title: "New Lead Assigned",
      message: "Lead 'ABC Jewellery — Full Jewellery ERP Suite' is assigned to you.",
      relatedCompanyId: abc._id,
      relatedLeadId: leads[0]._id
    },
    {
      userId: marketingManager._id,
      type: "campaign_target",
      title: "Campaign Target Reached",
      message: "Campaign 'Jewellery ERP India High-Intent ABM' matched 3 target accounts.",
      relatedCompanyId: abc._id
    },
    {
      userId: admin._id,
      type: "high_intent",
      title: "High-Intent Company Identified",
      message: "Rajwada Heritage Jewellers reached 75/100 (High Intent).",
      relatedCompanyId: rajwada._id
    }
  ]);

  console.log("Seed completed successfully!");
  console.log("Demo accounts (password for all: Password@123):");
  console.log(" - Admin:             admin@marketpulse.dev");
  console.log(" - Sales Manager:     salesmanager@marketpulse.dev");
  console.log(" - Sales Rep:         salesrep@marketpulse.dev");
  console.log(" - Marketing Manager: marketing@marketpulse.dev");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
