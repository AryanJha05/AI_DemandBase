(function () {
  "use strict";

  /* ========================================================================
     1. AUTHORITATIVE SPECIFICATION DATA (From PROJECT DOCUMENTATION.docx)
     ======================================================================== */

  const SCORING_RULES = {
    homepage_visit: { label: "Homepage Visit", page: "/", points: 5 },
    product_visit: { label: "Product Page Visit", page: "/products/jewellery-erp", points: 10 },
    pricing_visit: { label: "Pricing Page Visit", page: "/pricing", points: 20 },
    brochure_download: { label: "Brochure Download", page: "/resources/erp-brochure.pdf", points: 15 },
    contact_submission: { label: "Contact Form Submission", page: "/contact", points: 30 },
    repeated_visit: { label: "Repeated Website Visits", page: "/products/jewellery-erp", points: 10 }
  };

  const LEAD_STAGES = [
    "New",
    "Contacted",
    "Qualified",
    "Proposal",
    "Negotiation",
    "Converted",
    "Lost"
  ];

  const TASK_STATUSES = ["Pending", "In Progress", "Completed", "Overdue"];

  // Initial seed accounts for the interactive educational simulator:
  // ABC Jewellery uses the exact contacts and 80-point breakdown from Sections 6 (Modules 3 & 5).
  // Additional accounts are illustrative Jewellery ERP records structured per Module 2's schema.
  function createInitialState() {
    return {
      selectedCompanyId: "abc-jewellery",
      lastEventByCompany: {},
      companies: [
        {
          id: "abc-jewellery",
          name: "ABC Jewellery (Spec Example)",
          website: "https://abcjewellery.example",
          industry: "Jewellery",
          location: "Mumbai, India",
          country: "India",
          employeeCount: 180,
          annualRevenueCr: 45,
          size: "Medium",
          status: "Prospect",
          rep: "Ananya Rao",
          contacts: [
            { name: "Rahul Sharma", designation: "CEO" },
            { name: "Amit Verma", designation: "Marketing Manager" },
            { name: "Priya Patel", designation: "IT Manager" }
          ],
          activities: [
            { type: "homepage_visit", time: "10:02", session: "sess_abc_01" },
            { type: "product_visit", time: "10:06", session: "sess_abc_01" },
            { type: "pricing_visit", time: "10:11", session: "sess_abc_01" },
            { type: "brochure_download", time: "10:14", session: "sess_abc_01" },
            { type: "contact_submission", time: "10:19", session: "sess_abc_01" }
          ]
        },
        {
          id: "suvarna-exports",
          name: "Suvarna Gold Exports (Sample)",
          website: "https://suvarnagold.example",
          industry: "Jewellery",
          location: "Jaipur, India",
          country: "India",
          employeeCount: 420,
          annualRevenueCr: 110,
          size: "Large",
          status: "Prospect",
          rep: "Vikram Mehta",
          contacts: [
            { name: "Neha Kulkarni", designation: "Operations Head" },
            { name: "Rohan Jain", designation: "Finance Lead" }
          ],
          activities: [
            { type: "homepage_visit", time: "09:15", session: "sess_suv_04" },
            { type: "product_visit", time: "09:20", session: "sess_suv_04" },
            { type: "pricing_visit", time: "09:28", session: "sess_suv_04" },
            { type: "brochure_download", time: "09:35", session: "sess_suv_04" },
            { type: "repeated_visit", time: "14:10", session: "sess_suv_05" }
          ]
        },
        {
          id: "kiran-ornaments",
          name: "Kiran Ornaments Pvt Ltd (Sample)",
          website: "https://kiranornaments.example",
          industry: "Jewellery",
          location: "Surat, India",
          country: "India",
          employeeCount: 95,
          annualRevenueCr: 18,
          size: "Medium",
          status: "Prospect",
          rep: "Ananya Rao",
          contacts: [
            { name: "Suresh Desai", designation: "Managing Partner" }
          ],
          activities: [
            { type: "homepage_visit", time: "11:05", session: "sess_kir_02" },
            { type: "product_visit", time: "11:09", session: "sess_kir_02" },
            { type: "pricing_visit", time: "11:18", session: "sess_kir_02" },
            { type: "repeated_visit", time: "16:40", session: "sess_kir_03" }
          ]
        },
        {
          id: "deccan-gems",
          name: "Deccan Retail Jewels (Sample)",
          website: "https://deccanjewels.example",
          industry: "Jewellery",
          location: "Hyderabad, India",
          country: "India",
          employeeCount: 28,
          annualRevenueCr: 6,
          size: "Small",
          status: "Customer",
          rep: "Kabir Nair",
          contacts: [
            { name: "Meera Reddy", designation: "Store Director" }
          ],
          activities: [
            { type: "homepage_visit", time: "08:30", session: "sess_dec_01" },
            { type: "product_visit", time: "08:36", session: "sess_dec_01" }
          ]
        },
        {
          id: "al-noor-diamonds",
          name: "Al-Noor Diamond House (Sample)",
          website: "https://alnoordiamonds.example",
          industry: "Diamond Trading",
          location: "Dubai, UAE",
          country: "UAE",
          employeeCount: 240,
          annualRevenueCr: 88,
          size: "Large",
          status: "Prospect",
          rep: "Vikram Mehta",
          contacts: [
            { name: "Tariq Al-Mansoor", designation: "Procurement VP" },
            { name: "Farah Siddiqui", designation: "ERP Coordinator" }
          ],
          activities: [
            { type: "homepage_visit", time: "12:00", session: "sess_aln_01" },
            { type: "pricing_visit", time: "12:09", session: "sess_aln_01" },
            { type: "brochure_download", time: "12:14", session: "sess_aln_01" }
          ]
        }
      ],
      leads: [
        {
          id: "lead-1",
          title: "ABC Jewellery — Jewellery ERP Suite",
          companyId: "abc-jewellery",
          contactName: "Rahul Sharma (CEO)",
          rep: "Ananya Rao",
          stage: "Qualified",
          pipelineValue: 32000,
          month: "Jan"
        },
        {
          id: "lead-2",
          title: "Suvarna Gold — Multi-Branch ERP",
          companyId: "suvarna-exports",
          contactName: "Neha Kulkarni",
          rep: "Vikram Mehta",
          stage: "Proposal",
          pipelineValue: 48000,
          month: "Feb"
        },
        {
          id: "lead-3",
          title: "Kiran Ornaments — Inventory Module",
          companyId: "kiran-ornaments",
          contactName: "Suresh Desai",
          rep: "Ananya Rao",
          stage: "Contacted",
          pipelineValue: 19000,
          month: "Mar"
        },
        {
          id: "lead-4",
          title: "Deccan Retail — POS & Billing ERP",
          companyId: "deccan-gems",
          contactName: "Meera Reddy",
          rep: "Kabir Nair",
          stage: "Converted",
          pipelineValue: 24000,
          month: "Mar"
        },
        {
          id: "lead-5",
          title: "Al-Noor Diamonds — Wholesale ERP",
          companyId: "al-noor-diamonds",
          contactName: "Tariq Al-Mansoor",
          rep: "Vikram Mehta",
          stage: "Negotiation",
          pipelineValue: 55000,
          month: "Apr"
        }
      ],
      tasks: [
        {
          id: "task-1",
          title: "Schedule ERP demo with Rahul Sharma & Priya Patel",
          company: "ABC Jewellery",
          due: "Today, 4:00 PM",
          status: "Pending"
        },
        {
          id: "task-2",
          title: "Send revised multi-branch pricing sheet",
          company: "Suvarna Gold Exports",
          due: "Tomorrow, 11:00 AM",
          status: "In Progress"
        },
        {
          id: "task-3",
          title: "Follow up on inventory module brochure download",
          company: "Kiran Ornaments Pvt Ltd",
          due: "Yesterday",
          status: "Overdue"
        }
      ],
      notifications: [
        {
          text: "High-intent company identified: ABC Jewellery reached 80/100 (High Intent).",
          time: "10:19"
        },
        {
          text: "New lead assigned: Suvarna Gold — Multi-Branch ERP assigned to Vikram Mehta.",
          time: "09:40"
        },
        {
          text: "Follow-up task approaching/past due date for Kiran Ornaments Pvt Ltd.",
          time: "09:00"
        }
      ]
    };
  }

  let simState = createInitialState();

  /* ========================================================================
     2. REFERENCE DATA FOR ROLES, PAGES, MODULES, API, MILESTONES, RUBRIC
     ======================================================================== */

  const ROLES_DATA = {
    admin: {
      title: "Admin",
      summary: "Complete access across all MarketPulse modules, users, accounts, analytics, and system configuration.",
      responsibilities: [
        "Manage users across the platform",
        "Create, update, and delete user accounts",
        "Assign user roles (Admin, Sales Manager, Sales Rep, Marketing Manager)",
        "View all registered companies",
        "View all leads and marketing campaigns",
        "Access application-wide analytics",
        "Manage system settings"
      ],
      allowedPages: [
        "Login", "Register", "Dashboard", "Companies", "Company Details",
        "Contacts", "Leads", "Campaigns", "Campaign Details", "Tasks",
        "Notifications", "User Management", "Profile"
      ]
    },
    sales_manager: {
      title: "Sales Manager",
      summary: "Oversees sales representatives, account assignments, lead conversion, and sales performance analytics.",
      responsibilities: [
        "View company accounts",
        "Manage sales representatives",
        "Assign companies and leads to representatives",
        "Monitor lead conversion across the pipeline",
        "Track sales team performance",
        "View sales analytics"
      ],
      allowedPages: [
        "Login", "Register", "Dashboard", "Companies", "Company Details",
        "Contacts", "Leads", "Tasks", "Notifications", "Profile"
      ]
    },
    sales_rep: {
      title: "Sales Representative",
      summary: "Works assigned companies and leads, monitors visitor activity timelines, and executes follow-up tasks.",
      responsibilities: [
        "View assigned companies",
        "View company website activities and intent breakdown",
        "Manage assigned leads",
        "Update lead status across the 7 pipeline stages",
        "Add follow-up tasks",
        "Record notes and customer interactions"
      ],
      allowedPages: [
        "Login", "Register", "Dashboard", "Companies", "Company Details",
        "Contacts", "Leads", "Tasks", "Notifications", "Profile"
      ]
    },
    marketing_manager: {
      title: "Marketing Manager",
      summary: "Designs targeted ABM campaigns, selects matching company audiences, and tracks campaign conversion analytics.",
      responsibilities: [
        "Create marketing campaigns",
        "Define target audiences (industry, location, min intent score, company size)",
        "Select target companies for campaigns",
        "Monitor campaign performance and conversion rate",
        "View marketing analytics"
      ],
      allowedPages: [
        "Login", "Register", "Dashboard", "Companies", "Company Details",
        "Campaigns", "Campaign Details", "Notifications", "Profile"
      ]
    }
  };

  const ALL_PAGES = [
    { name: "Login", purpose: "User authentication" },
    { name: "Register", purpose: "New user registration" },
    { name: "Dashboard", purpose: "Business overview & analytics" },
    { name: "Companies", purpose: "Company listing, search & filters" },
    { name: "Company Details", purpose: "Company info, score breakdown & timeline" },
    { name: "Contacts", purpose: "Contact management" },
    { name: "Leads", purpose: "Lead management & 7-stage pipeline" },
    { name: "Campaigns", purpose: "Marketing campaign management" },
    { name: "Campaign Details", purpose: "Campaign audience & performance" },
    { name: "Tasks", purpose: "Follow-up task management" },
    { name: "Notifications", purpose: "Real-time & stored alerts" },
    { name: "User Management", purpose: "Admin user & role administration" },
    { name: "Profile", purpose: "User profile & password change" }
  ];

  const MODULES_DATA = {
    m1: {
      badge: "Module 1",
      title: "Authentication and User Management",
      objective: "Implement a secure authentication system that allows users to access the application based on their assigned roles.",
      features: [
        "User registration, login, and logout",
        "Password hashing using bcrypt (never plain text)",
        "JWT-based authentication",
        "Protected frontend routes & protected backend APIs",
        "Role-based authorization (RBAC) across 4 roles",
        "User profile management and password change functionality"
      ],
      behaviour: [
        "Users must log in before accessing protected application pages.",
        "Invalid login credentials display clear, meaningful error messages.",
        "Users can only access resources permitted by their assigned roles.",
        "Authentication is always validated on the backend, never frontend-only."
      ],
      tableTitle: null,
      tableRows: []
    },
    m2: {
      badge: "Module 2",
      title: "Company and Account Management",
      objective: "Create a centralized database of potential customer companies, where each company represents a prospective business account.",
      features: [
        "Full CRUD: Add, view all, view individual details, update, delete/archive companies",
        "Search companies by name with debounced input",
        "Filter by industry, location, company size, and account status",
        "Sort records by intent score or estimated annual revenue",
        "Server-side pagination for large datasets"
      ],
      behaviour: [
        "Newly added companies persist in MongoDB and appear immediately in listings.",
        "All search, filter, sort, and pagination queries execute against backend data."
      ],
      tableTitle: "Company Schema Fields",
      tableRows: [
        ["Company Name", "Name of the business"],
        ["Website", "Company website URL"],
        ["Industry", "Business industry (e.g., Jewellery)"],
        ["Location", "City or country"],
        ["Employee Count", "Approximate employee strength"],
        ["Annual Revenue", "Estimated annual revenue"],
        ["Company Size", "Small, Medium, Large"],
        ["Status", "Prospect, Customer, Inactive"],
        ["Intent Score", "Calculated buying intent score (0–100)"],
        ["Created At", "Record creation date"]
      ]
    },
    m3: {
      badge: "Module 3",
      title: "Contact and Lead Management",
      objective: "Manage multiple individual stakeholders associated with target companies and track sales opportunities from discovery to conversion.",
      features: [
        "Contacts: Add, edit, delete, search, store designation & view per company",
        "Example (ABC Jewellery): Rahul Sharma (CEO), Amit Verma (Marketing Manager), Priya Patel (IT Manager)",
        "Leads: Create leads, link to company & contact, assign to sales reps",
        "Add notes, schedule follow-ups, and track lead conversion",
        "7 Lead Stages: New, Contacted, Qualified, Proposal, Negotiation, Converted, Lost"
      ],
      behaviour: [
        "Sales representatives view their assigned leads and update stage progress.",
        "Sales managers view leads across all representatives on their team."
      ],
      tableTitle: "Contact Schema Fields",
      tableRows: [
        ["First Name / Last Name", "Contact's full name"],
        ["Email / Phone", "Email address and contact number"],
        ["Designation", "Job title (e.g., CEO, IT Manager)"],
        ["Company ID", "Reference to associated company"],
        ["Created At", "Creation timestamp"]
      ]
    },
    m4: {
      badge: "Module 4",
      title: "Website Activity and Visitor Tracking",
      objective: "Record and monitor potential customer behaviour on a demonstration ERP business website.",
      features: [
        "Demonstration website for a fictional company selling ERP software",
        "Required Demo Pages: Homepage, Product page, Pricing page, About page, Contact page, Brochure download option",
        "Activity Record stores: Company ID or visitor ID, Event type, Visited page, Timestamp, Session identifier, Metadata",
        "Educational scope: Simulated company identities or demo form association (no commercial IP enrichment required)"
      ],
      behaviour: [
        "Opening a tracked page sends an activity event to the MarketPulse backend.",
        "Downloading a brochure emits the corresponding event.",
        "Submitting an enquiry records the activity and optionally creates a lead.",
        "All recorded events appear on the company's activity timeline."
      ],
      tableTitle: "6 Tracked Website Activities",
      tableRows: [
        ["Homepage Visit", "Visitor opens the homepage"],
        ["Product Page Visit", "Visitor views product details"],
        ["Pricing Page Visit", "Visitor views pricing"],
        ["Brochure Download", "Visitor downloads a brochure"],
        ["Contact Form Submission", "Visitor submits an enquiry"],
        ["Repeated Visit", "Visitor returns to the website"]
      ]
    },
    m5: {
      badge: "Module 5",
      title: "Buying Intent Scoring Engine",
      objective: "Calculate how interested each company is based on recorded activities and classify accounts into actionable intent tiers.",
      features: [
        "Automatically recalculates company intent scores on new activity events",
        "Normalizes final intent score to a maximum of 100",
        "Classifies accounts: 0–39 Low Intent, 40–69 Medium Intent, 70–100 High Intent",
        "Displays score in company listings and full score breakdown in company details",
        "Backend-enforced scoring logic (not exclusively frontend)",
        "Duplicate-event protection prevents accidental double-counting"
      ],
      behaviour: [
        "Spec Example (ABC Jewellery): Homepage (+5) + Product (+10) + Pricing (+20) + Brochure (+15) + Contact Form (+30) = 80 (High Intent).",
        "Users can sort company directories by Intent Score to prioritize outreach."
      ],
      tableTitle: "Initial Scoring Rules",
      tableRows: [
        ["Homepage Visit", "+5 points"],
        ["Product Page Visit", "+10 points"],
        ["Pricing Page Visit", "+20 points"],
        ["Brochure Download", "+15 points"],
        ["Contact Form Submission", "+30 points"],
        ["Repeated Website Visits", "+10 points"]
      ]
    },
    m6: {
      badge: "Module 6",
      title: "Marketing Campaign Management",
      objective: "Enable marketing managers to create targeted ABM campaigns and filter matching companies by firmographics and intent.",
      features: [
        "Create, edit, delete, or archive campaigns",
        "Define target audience (Industry, Location, Minimum Intent Score, Company Size)",
        "Example Scenario: Jewellery ERP in India with Intent Score >= 60 and Size Medium/Large",
        "Associate matching companies via CampaignAccounts collection",
        "Track status (Draft, Active, Completed) and campaign performance analytics"
      ],
      behaviour: [
        "Displays Total targeted companies, Total contacts targeted, Enquiries, Converted leads, and Conversion rate.",
        "Email/ad platform integrations are optional; engagement can be simulated via the demo site."
      ],
      tableTitle: "Campaign Schema Fields",
      tableRows: [
        ["Campaign Name / Description", "Name and campaign objective"],
        ["Target Industry / Location", "Industry and geographic audience"],
        ["Minimum Intent Score", "Qualification threshold (e.g., 60)"],
        ["Start Date / End Date", "Campaign active schedule"],
        ["Status", "Draft, Active, Completed"],
        ["Created By", "Marketing Manager user reference"]
      ]
    },
    m7: {
      badge: "Module 7",
      title: "Analytics Dashboard",
      objective: "Provide a centralized, role-aware executive dashboard powered by MongoDB aggregation pipelines.",
      features: [
        "8 Required KPIs: Total Companies, Total Contacts, Total Leads, High Intent Accounts, Active Campaigns, Converted Leads, Conversion Rate, Revenue Pipeline",
        "6 Required Charts: Leads by status, Companies by industry, Monthly lead generation, Campaign performance, High-intent companies, Sales representative performance",
        "Uses MongoDB aggregation pipelines via backend APIs",
        "Visualized with Recharts or Chart.js in React"
      ],
      behaviour: [
        "Dashboard data is fetched from backend APIs—never hardcoded.",
        "Charts and metrics update dynamically as underlying records change.",
        "Users only view analytics permitted by their role."
      ],
      tableTitle: "Required Dashboard Metrics",
      tableRows: [
        ["Total Companies / Contacts / Leads", "Live database counts"],
        ["High Intent Accounts", "Companies scoring 70–100"],
        ["Active Campaigns", "Campaigns currently in Active status"],
        ["Converted Leads & Rate", "Converted count and percentage"],
        ["Revenue Pipeline", "Estimated value of open opportunities"]
      ]
    },
    m8: {
      badge: "Module 8",
      title: "Task Management and Notifications",
      objective: "Equip sales representatives to manage follow-up tasks and receive real-time Socket.IO and persisted MongoDB notifications.",
      features: [
        "Create tasks, assign to users, associate with companies or leads, set due dates",
        "4 Task Statuses: Pending, In Progress, Completed, Overdue",
        "Real-time push notifications delivered via Socket.IO",
        "Notification records stored in MongoDB so users can review history"
      ],
      behaviour: [
        "Triggers notifications on 5 events: (1) High-intent company identified, (2) New lead assigned, (3) Follow-up task approaching due date, (4) Lead changes status, (5) Campaign reaches its target."
      ],
      tableTitle: "5 Notification Triggers",
      tableRows: [
        ["High-Intent Account", "Company crosses High Intent threshold"],
        ["Lead Assignment", "A new lead is assigned to a rep"],
        ["Task Due Reminder", "Follow-up task approaches due date"],
        ["Lead Stage Change", "A lead's status changes"],
        ["Campaign Target", "A campaign reaches its target"]
      ]
    }
  };

  const API_ENDPOINTS = [
    { method: "POST", path: "/api/auth/register", desc: "Register user", module: "Module 1 (Users)" },
    { method: "POST", path: "/api/auth/login", desc: "Login user & issue JWT", module: "Module 1 (Users)" },
    { method: "GET", path: "/api/users", desc: "Get users (Admin / Manager)", module: "Module 1 (Users)" },
    { method: "GET", path: "/api/companies", desc: "Get companies (search, filter, sort, paginate)", module: "Module 2 (Companies)" },
    { method: "POST", path: "/api/companies", desc: "Create company", module: "Module 2 (Companies)" },
    { method: "GET", path: "/api/companies/:id", desc: "Get company details & intent breakdown", module: "Module 2 (Companies)" },
    { method: "PUT", path: "/api/companies/:id", desc: "Update company", module: "Module 2 (Companies)" },
    { method: "DELETE", path: "/api/companies/:id", desc: "Delete or archive company", module: "Module 2 (Companies)" },
    { method: "GET", path: "/api/contacts", desc: "Get contacts", module: "Module 3 (Contacts)" },
    { method: "POST", path: "/api/contacts", desc: "Create contact", module: "Module 3 (Contacts)" },
    { method: "GET", path: "/api/leads", desc: "Get leads", module: "Module 3 (Leads)" },
    { method: "POST", path: "/api/leads", desc: "Create lead", module: "Module 3 (Leads)" },
    { method: "PUT", path: "/api/leads/:id", desc: "Update lead status & notes", module: "Module 3 (Leads)" },
    { method: "GET", path: "/api/activities", desc: "Get visitor activities", module: "Module 4 (Activities)" },
    { method: "POST", path: "/api/activities", desc: "Record activity & recalculate intent score", module: "Modules 4 & 5" },
    { method: "GET", path: "/api/campaigns", desc: "Get campaigns", module: "Module 6 (Campaigns)" },
    { method: "POST", path: "/api/campaigns", desc: "Create campaign", module: "Module 6 (Campaigns)" },
    { method: "GET", path: "/api/tasks", desc: "Get follow-up tasks", module: "Module 8 (Tasks)" },
    { method: "POST", path: "/api/tasks", desc: "Create task", module: "Module 8 (Tasks)" },
    { method: "GET", path: "/api/notifications", desc: "Get stored user notifications", module: "Module 8 (Notifications)" },
    { method: "GET", path: "/api/analytics/dashboard", desc: "Get dashboard KPIs & aggregation charts", module: "Module 7 (Analytics)" }
  ];

  const MILESTONES_DATA = [
    {
      num: "Milestone 1",
      title: "Requirement Analysis & UI Planning",
      items: ["Problem statement understanding", "Application workflow", "UI wireframes", "Database design", "ER diagram"]
    },
    {
      num: "Milestone 2",
      title: "Frontend Development",
      items: ["React application setup", "Navigation & layouts", "Dashboard UI", "Company management pages", "Forms & reusable components"]
    },
    {
      num: "Milestone 3",
      title: "Backend Development",
      items: ["Express server", "MongoDB connection", "Mongoose schemas", "REST APIs", "CRUD functionality"]
    },
    {
      num: "Milestone 4",
      title: "Authentication & Authorization",
      items: ["Registration and login", "JWT implementation", "Password hashing", "Protected routes", "Role-based access"]
    },
    {
      num: "Milestone 5",
      title: "Core Business Functionality",
      items: ["Contact management", "Lead management", "Activity tracking", "Intent scoring", "Campaign management"]
    },
    {
      num: "Milestone 6",
      title: "Advanced Functionality",
      items: ["Analytics dashboard", "Task management", "Notifications", "Socket.IO integration"]
    },
    {
      num: "Milestone 7",
      title: "Testing & Deployment",
      items: ["API testing (Postman)", "Frontend testing", "Bug fixing", "GitHub repository", "Deployed application & demo"]
    }
  ];

  const TESTING_ITEMS = [
    "1. Registration with valid & invalid info",
    "2. Login with correct & incorrect credentials",
    "3. Unauthorized API access blocking",
    "4. Role-based permissions enforcement",
    "5. Company creation, modification & deletion",
    "6. Contact and lead management",
    "7. Website activity recording",
    "8. Intent score calculation & normalization",
    "9. Campaign creation and audience filtering",
    "10. Dashboard analytics accuracy",
    "11. Task creation and completion",
    "12. Real-time & stored notification generation"
  ];

  const RUBRIC_DATA = [
    { label: "Backend Architecture & API Development", weight: 20 },
    { label: "Frontend UI & React Implementation", weight: 15 },
    { label: "MongoDB Database Design", weight: 15 },
    { label: "Core Business Logic (Scoring, Leads, Campaigns)", weight: 15 },
    { label: "Authentication & Authorization (JWT + RBAC)", weight: 10 },
    { label: "Analytics & Advanced Functionality", weight: 10 },
    { label: "Testing & Error Handling", weight: 5 },
    { label: "Code Quality & GitHub Repository", weight: 5 },
    { label: "Project Demonstration & Explanation", weight: 5 }
  ];

  const DELIVERABLES_DATA = [
    [1, "GitHub Repository", "Complete frontend & backend source code"],
    [2, "Project Documentation", "Features and system architecture"],
    [3, "Database Design", "9 MongoDB collections and relationships"],
    [4, "API Documentation", "Endpoints and request/response details"],
    [5, "Postman Collection", "Backend API testing suite"],
    [6, "Environment Config", "Sample .env.example file (no secrets)"],
    [7, "Deployed Application", "Working live application URL"],
    [8, "Project Presentation", "Explanation of implementation"],
    [9, "Demo Video", "Complete end-to-end walkthrough"]
  ];

  /* ========================================================================
     3. UTILITY FUNCTIONS
     ======================================================================== */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function computeCompanyScore(company) {
    let rawTotal = 0;
    const counts = {};
    Object.keys(SCORING_RULES).forEach((key) => {
      counts[key] = 0;
    });

    company.activities.forEach((act) => {
      const rule = SCORING_RULES[act.type];
      if (rule) {
        counts[act.type] += 1;
        rawTotal += rule.points;
      }
    });

    const normalized = Math.min(100, rawTotal);
    let tier = "Low Intent";
    let tierClass = "intent-low";
    let barColor = "#64748b";

    if (normalized >= 70) {
      tier = "High Intent";
      tierClass = "intent-high";
      barColor = "#047857";
    } else if (normalized >= 40) {
      tier = "Medium Intent";
      tierClass = "intent-medium";
      barColor = "#d97706";
    }

    return { rawTotal, normalized, tier, tierClass, barColor, counts };
  }

  function currentClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function pushNotification(text) {
    simState.notifications.unshift({ text, time: currentClock() });
    renderNotifications();
  }

  /* ========================================================================
     4. HEADER NAVIGATION & SCROLL-SPY
     ======================================================================== */

  function initNavigation() {
    const toggleBtn = document.getElementById("nav-toggle");
    const nav = document.getElementById("main-nav");
    const links = Array.from(document.querySelectorAll(".nav-link"));

    if (toggleBtn && nav) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
      });

      links.forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          toggleBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const sections = links
      .map((l) => document.querySelector(l.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              links.forEach((l) => {
                l.classList.toggle("is-active", l.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-25% 0px -65% 0px" }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* ========================================================================
     5. INTERACTIVE SIMULATOR (Tabs, Visitor Events, Campaigns, Leads, Charts)
     ======================================================================== */

  function initSimulator() {
    const tabs = Array.from(document.querySelectorAll(".sim-tab"));
    const panels = {
      "intent-lab": document.getElementById("sim-panel-intent-lab"),
      "pipeline-campaigns": document.getElementById("sim-panel-pipeline-campaigns"),
      "analytics-preview": document.getElementById("sim-panel-analytics-preview")
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.simTab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        Object.entries(panels).forEach(([key, panel]) => {
          if (panel) {
            const active = key === target;
            panel.classList.toggle("is-active", active);
            panel.hidden = !active;
          }
        });
        if (target === "analytics-preview") {
          renderAnalyticsDashboard();
        }
      });
    });

    // Notification drawer toggle
    const notifToggle = document.getElementById("sim-notif-toggle");
    const notifDrawer = document.getElementById("sim-notif-drawer");
    const clearNotifs = document.getElementById("sim-clear-notifs");

    notifToggle.addEventListener("click", () => {
      const willShow = notifDrawer.hidden;
      notifDrawer.hidden = !willShow;
      notifToggle.setAttribute("aria-expanded", String(willShow));
    });

    clearNotifs.addEventListener("click", () => {
      simState.notifications = [];
      renderNotifications();
    });

    // Company selector
    const companySelect = document.getElementById("sim-company-select");
    companySelect.addEventListener("change", (e) => {
      simState.selectedCompanyId = e.target.value;
      document.getElementById("sim-event-feedback").textContent = "";
      renderIntentLab();
    });

    // Demo Website Event buttons
    document.getElementById("sim-event-buttons").addEventListener("click", (e) => {
      const btn = e.target.closest(".event-btn");
      if (!btn) return;
      handleSimulatedEvent(btn.dataset.event);
    });

    // Reset button
    document.getElementById("sim-reset-btn").addEventListener("click", () => {
      simState = createInitialState();
      document.getElementById("sim-event-feedback").textContent = "Simulation reset to initial document baseline.";
      document.getElementById("sim-event-feedback").classList.remove("is-warn");
      renderAllSimulatorViews();
    });

    // Campaign filter controls
    const campIndustry = document.getElementById("camp-industry");
    const campLocation = document.getElementById("camp-location");
    const campMinIntent = document.getElementById("camp-min-intent");
    const sizeChecks = Array.from(document.querySelectorAll(".camp-size-check"));

    [campIndustry, campLocation, campMinIntent, ...sizeChecks].forEach((el) => {
      el.addEventListener("input", () => {
        document.getElementById("camp-min-intent-val").textContent = campMinIntent.value;
        renderCampaignMatcher();
      });
      el.addEventListener("change", renderCampaignMatcher);
    });

    document.getElementById("sim-load-doc-campaign").addEventListener("click", () => {
      campIndustry.value = "Jewellery";
      campLocation.value = "India";
      campMinIntent.value = "60";
      document.getElementById("camp-min-intent-val").textContent = "60";
      sizeChecks.forEach((cb) => {
        cb.checked = cb.value === "Medium" || cb.value === "Large";
      });
      renderCampaignMatcher();
    });

    renderAllSimulatorViews();
  }

  function handleSimulatedEvent(eventType) {
    const company = simState.companies.find((c) => c.id === simState.selectedCompanyId);
    if (!company || !SCORING_RULES[eventType]) return;

    const dedupeEnabled = document.getElementById("sim-dedupe-toggle").checked;
    const feedbackEl = document.getElementById("sim-event-feedback");
    const prevScore = computeCompanyScore(company).normalized;

    if (dedupeEnabled && simState.lastEventByCompany[company.id] === eventType) {
      feedbackEl.textContent = `Duplicate "${SCORING_RULES[eventType].label}" blocked to prevent accidental double-counting.`;
      feedbackEl.classList.add("is-warn");
      return;
    }

    simState.lastEventByCompany[company.id] = eventType;
    company.activities.push({
      type: eventType,
      time: currentClock(),
      session: `sess_${company.id.slice(0, 3)}_live`
    });

    const newMetrics = computeCompanyScore(company);
    feedbackEl.textContent = `Recorded ${SCORING_RULES[eventType].label} (+${SCORING_RULES[eventType].points} pts). New score: ${newMetrics.normalized}/100.`;
    feedbackEl.classList.remove("is-warn");

    if (prevScore < 70 && newMetrics.normalized >= 70) {
      pushNotification(`High-intent company identified: ${company.name} crossed ${newMetrics.normalized}/100.`);
    }
    if (eventType === "contact_submission") {
      pushNotification(`Enquiry submitted by ${company.name} — lead follow-up recommended.`);
    }

    renderAllSimulatorViews();
  }

  function renderAllSimulatorViews() {
    renderCompanyDropdown();
    renderIntentLab();
    renderCampaignMatcher();
    renderLeadsAndTasks();
    renderNotifications();
    renderAnalyticsDashboard();
  }

  function renderCompanyDropdown() {
    const select = document.getElementById("sim-company-select");
    select.innerHTML = simState.companies
      .map((c) => {
        const s = computeCompanyScore(c);
        return `<option value="${escapeHtml(c.id)}" ${c.id === simState.selectedCompanyId ? "selected" : ""}>${escapeHtml(c.name)} — ${s.normalized} pts (${s.tier})</option>`;
      })
      .join("");
  }

  function renderIntentLab() {
    const company = simState.companies.find((c) => c.id === simState.selectedCompanyId);
    if (!company) return;

    const score = computeCompanyScore(company);

    // Snapshot
    document.getElementById("sim-company-snapshot").innerHTML = `
      <div class="snap-cell"><small>Industry &amp; Size</small><strong>${escapeHtml(company.industry)} · ${escapeHtml(company.size)}</strong></div>
      <div class="snap-cell"><small>Location</small><strong>${escapeHtml(company.location)}</strong></div>
      <div class="snap-cell"><small>Employees / Rev</small><strong>${company.employeeCount} · ₹${company.annualRevenueCr} Cr</strong></div>
      <div class="snap-cell"><small>Account Status</small><strong>${escapeHtml(company.status)}</strong></div>
    `;

    // Score meter
    const badge = document.getElementById("sim-intent-badge");
    badge.textContent = score.tier;
    badge.className = `intent-badge ${score.tierClass}`;

    document.getElementById("sim-score-value").textContent = String(score.normalized);
    const fill = document.getElementById("sim-score-fill");
    fill.style.width = `${score.normalized}%`;
    fill.style.backgroundColor = score.barColor;

    // Breakdown table
    const breakdownBody = document.getElementById("sim-breakdown-body");
    breakdownBody.innerHTML = Object.entries(SCORING_RULES)
      .map(([key, rule]) => {
        const count = score.counts[key] || 0;
        const pts = count * rule.points;
        return `
          <tr>
            <td>${escapeHtml(rule.label)}</td>
            <td><code>+${rule.points}</code></td>
            <td>${count}</td>
            <td><strong>${pts}</strong></td>
          </tr>
        `;
      })
      .join("") + `
        <tr>
          <td colspan="3"><strong>Total (Raw: ${score.rawTotal} &rarr; Normalized max 100)</strong></td>
          <td><strong>${score.normalized}</strong></td>
        </tr>
      `;

    // Contacts strip
    document.getElementById("sim-contacts-strip").innerHTML = company.contacts
      .map((ct) => `<span class="contact-chip"><strong>${escapeHtml(ct.name)}</strong> · ${escapeHtml(ct.designation)}</span>`)
      .join("");

    // Activity timeline (most recent first)
    const timeline = document.getElementById("sim-activity-timeline");
    const items = [...company.activities].reverse();
    timeline.innerHTML = items
      .map((act) => {
        const rule = SCORING_RULES[act.type];
        return `
          <li class="timeline-item">
            <div>
              <strong>${escapeHtml(rule ? rule.label : act.type)}</strong>
              <div><small>${escapeHtml(rule ? rule.page : "")} · ${escapeHtml(act.session)}</small></div>
            </div>
            <small>${escapeHtml(act.time)} (+${rule ? rule.points : 0})</small>
          </li>
        `;
      })
      .join("");
  }

  function getMatchingCompanies() {
    const industry = document.getElementById("camp-industry").value;
    const location = document.getElementById("camp-location").value;
    const minIntent = Number(document.getElementById("camp-min-intent").value);
    const allowedSizes = Array.from(document.querySelectorAll(".camp-size-check:checked")).map((c) => c.value);

    return simState.companies.filter((c) => {
      const score = computeCompanyScore(c).normalized;
      const matchIndustry = industry === "All" || c.industry === industry;
      const matchLocation = location === "All" || c.country === location;
      const matchSize = allowedSizes.includes(c.size);
      const matchScore = score >= minIntent;
      return matchIndustry && matchLocation && matchSize && matchScore;
    });
  }

  function renderCampaignMatcher() {
    const matched = getMatchingCompanies();
    const totalContacts = matched.reduce((acc, c) => acc + c.contacts.length, 0);
    const matchedIds = new Set(matched.map((c) => c.id));
    const enquiries = matched.reduce(
      (acc, c) => acc + c.activities.filter((a) => a.type === "contact_submission").length,
      0
    );
    const convertedLeads = simState.leads.filter(
      (l) => matchedIds.has(l.companyId) && l.stage === "Converted"
    ).length;
    const relatedLeads = simState.leads.filter((l) => matchedIds.has(l.companyId)).length;
    const convRate = relatedLeads > 0 ? Math.round((convertedLeads / relatedLeads) * 100) : 0;

    document.getElementById("sim-campaign-metrics").innerHTML = `
      <div class="camp-stat"><small>Targeted Companies</small><strong>${matched.length}</strong></div>
      <div class="camp-stat"><small>Targeted Contacts</small><strong>${totalContacts}</strong></div>
      <div class="camp-stat"><small>Enquiries</small><strong>${enquiries}</strong></div>
      <div class="camp-stat"><small>Conversion Rate</small><strong>${convRate}%</strong></div>
    `;

    const listEl = document.getElementById("sim-matched-accounts");
    if (!matched.length) {
      listEl.innerHTML = `<div class="matched-row"><span>No accounts match the selected campaign criteria. Try lowering Minimum Intent Score or expanding Company Size.</span></div>`;
      return;
    }

    listEl.innerHTML = matched
      .map((c) => {
        const s = computeCompanyScore(c);
        return `
          <div class="matched-row">
            <div>
              <strong>${escapeHtml(c.name)}</strong>
              <small>${escapeHtml(c.industry)} · ${escapeHtml(c.location)} · ${escapeHtml(c.size)} · ${c.contacts.length} contact(s)</small>
            </div>
            <span class="intent-badge ${s.tierClass}">${s.normalized} pts</span>
          </div>
        `;
      })
      .join("");
  }

  function renderLeadsAndTasks() {
    const leadsContainer = document.getElementById("sim-leads-list");
    leadsContainer.innerHTML = simState.leads
      .map((lead) => {
        const options = LEAD_STAGES.map(
          (st) => `<option value="${st}" ${lead.stage === st ? "selected" : ""}>${st}</option>`
        ).join("");
        return `
          <div class="lead-row">
            <div>
              <strong>${escapeHtml(lead.title)}</strong>
              <div><small>Contact: ${escapeHtml(lead.contactName)} · Rep: ${escapeHtml(lead.rep)} · Est: $${lead.pipelineValue.toLocaleString()}</small></div>
            </div>
            <select aria-label="Lead stage for ${escapeHtml(lead.title)}" data-lead-id="${escapeHtml(lead.id)}" class="form-select lead-stage-select">
              ${options}
            </select>
          </div>
        `;
      })
      .join("");

    leadsContainer.querySelectorAll(".lead-stage-select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const lead = simState.leads.find((l) => l.id === e.target.dataset.leadId);
        if (!lead) return;
        const oldStage = lead.stage;
        lead.stage = e.target.value;
        pushNotification(`Lead status changed: "${lead.title}" moved from ${oldStage} to ${lead.stage}.`);
        renderCampaignMatcher();
        renderAnalyticsDashboard();
      });
    });

    const tasksContainer = document.getElementById("sim-tasks-list");
    tasksContainer.innerHTML = simState.tasks
      .map((task) => {
        const options = TASK_STATUSES.map(
          (st) => `<option value="${st}" ${task.status === st ? "selected" : ""}>${st}</option>`
        ).join("");
        return `
          <div class="task-row">
            <div>
              <strong>${escapeHtml(task.title)}</strong>
              <div><small>${escapeHtml(task.company)} · Due: ${escapeHtml(task.due)}</small></div>
            </div>
            <select aria-label="Task status for ${escapeHtml(task.title)}" data-task-id="${escapeHtml(task.id)}" class="form-select task-status-select">
              ${options}
            </select>
          </div>
        `;
      })
      .join("");

    tasksContainer.querySelectorAll(".task-status-select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const task = simState.tasks.find((t) => t.id === e.target.dataset.taskId);
        if (!task) return;
        task.status = e.target.value;
        pushNotification(`Task updated: "${task.title}" marked as ${task.status}.`);
      });
    });
  }

  function renderNotifications() {
    document.getElementById("sim-notif-count").textContent = String(simState.notifications.length);
    const list = document.getElementById("sim-notif-list");
    if (!simState.notifications.length) {
      list.innerHTML = `<li class="notif-item"><span>No unread notifications in simulation queue.</span></li>`;
      return;
    }
    list.innerHTML = simState.notifications
      .map(
        (n) => `
          <li class="notif-item">
            <span>${escapeHtml(n.text)}</span>
            <time>${escapeHtml(n.time)}</time>
          </li>
        `
      )
      .join("");
  }

  function renderBarList(containerId, items, colorClass = "") {
    const el = document.getElementById(containerId);
    if (!el) return;
    const maxVal = Math.max(1, ...items.map((i) => i.value));
    el.innerHTML = `<div class="bar-chart-list">${items
      .map((item) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return `
          <div class="bar-row">
            <div class="bar-row-head">
              <span>${escapeHtml(item.label)}</span>
              <strong>${escapeHtml(item.display || item.value)}</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill ${colorClass}" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join("")}</div>`;
  }

  function renderAnalyticsDashboard() {
    const totalCompanies = simState.companies.length;
    const totalContacts = simState.companies.reduce((sum, c) => sum + c.contacts.length, 0);
    const totalLeads = simState.leads.length;
    const highIntentAccounts = simState.companies.filter((c) => computeCompanyScore(c).normalized >= 70).length;
    const activeCampaigns = 1; // Jewellery ERP India ABM Campaign (active scenario)
    const convertedLeads = simState.leads.filter((l) => l.stage === "Converted").length;
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;
    const openPipeline = simState.leads
      .filter((l) => l.stage !== "Lost" && l.stage !== "Converted")
      .reduce((sum, l) => sum + l.pipelineValue, 0);

    document.getElementById("sim-kpi-grid").innerHTML = `
      <div class="kpi-card"><small>Total Companies</small><strong>${totalCompanies}</strong></div>
      <div class="kpi-card"><small>Total Contacts</small><strong>${totalContacts}</strong></div>
      <div class="kpi-card"><small>Total Leads</small><strong>${totalLeads}</strong></div>
      <div class="kpi-card"><small>High Intent Accounts</small><strong>${highIntentAccounts}</strong></div>
      <div class="kpi-card"><small>Active Campaigns</small><strong>${activeCampaigns}</strong></div>
      <div class="kpi-card"><small>Converted Leads</small><strong>${convertedLeads}</strong></div>
      <div class="kpi-card"><small>Conversion Rate</small><strong>${conversionRate}%</strong></div>
      <div class="kpi-card"><small>Revenue Pipeline</small><strong>$${openPipeline.toLocaleString()}</strong></div>
    `;

    // Chart 1: Leads by status
    const stageCounts = LEAD_STAGES.map((stage) => ({
      label: stage,
      value: simState.leads.filter((l) => l.stage === stage).length
    })).filter((x) => x.value > 0);
    renderBarList("chart-leads-status", stageCounts);

    // Chart 2: Companies by industry
    const industries = [...new Set(simState.companies.map((c) => c.industry))];
    renderBarList(
      "chart-companies-industry",
      industries.map((ind) => ({
        label: ind,
        value: simState.companies.filter((c) => c.industry === ind).length
      })),
      "teal"
    );

    // Chart 3: Monthly lead generation
    const months = ["Jan", "Feb", "Mar", "Apr"];
    renderBarList(
      "chart-monthly-leads",
      months.map((m) => ({
        label: m,
        value: simState.leads.filter((l) => l.month === m).length
      }))
    );

    // Chart 4: Campaign performance (Audience Matched vs Enquiries vs Converted)
    const matched = getMatchingCompanies();
    const matchedEnquiries = matched.reduce(
      (sum, c) => sum + c.activities.filter((a) => a.type === "contact_submission").length,
      0
    );
    renderBarList(
      "chart-campaign-perf",
      [
        { label: "Targeted Accounts", value: matched.length },
        { label: "Enquiries", value: matchedEnquiries },
        { label: "Converted Leads", value: convertedLeads }
      ],
      "emerald"
    );

    // Chart 5: High-intent companies
    const sortedCompanies = [...simState.companies]
      .map((c) => ({ label: c.name.replace(" (Spec Example)", "").replace(" (Sample)", ""), value: computeCompanyScore(c).normalized }))
      .sort((a, b) => b.value - a.value);
    renderBarList(
      "chart-high-intent",
      sortedCompanies.map((item) => ({ ...item, display: `${item.value}/100` })),
      "emerald"
    );

    // Chart 6: Sales representative performance
    const reps = [...new Set(simState.leads.map((l) => l.rep))];
    renderBarList(
      "chart-rep-perf",
      reps.map((rep) => {
        const repLeads = simState.leads.filter((l) => l.rep === rep);
        const won = repLeads.filter((l) => l.stage === "Converted").length;
        return {
          label: rep,
          value: repLeads.length,
          display: `${repLeads.length} leads (${won} won)`
        };
      }),
      "teal"
    );
  }

  /* ========================================================================
     6. ROLES & 13 APPLICATION PAGES EXPLORER (Sections 5 & 7)
     ======================================================================== */

  function initRbacExplorer() {
    const roleBtns = Array.from(document.querySelectorAll(".role-btn"));

    function renderRole(roleKey) {
      const role = ROLES_DATA[roleKey];
      if (!role) return;

      document.getElementById("role-responsibilities-panel").innerHTML = `
        <div class="card-head">
          <span class="section-kicker">Role Profile</span>
          <h3>${escapeHtml(role.title)}</h3>
        </div>
        <p class="muted-intro">${escapeHtml(role.summary)}</p>
        <ul class="bullet-list">
          ${role.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
        </ul>
      `;

      document.getElementById("role-pages-matrix").innerHTML = ALL_PAGES.map((page) => {
        const allowed = role.allowedPages.includes(page.name);
        return `
          <div class="page-pill ${allowed ? "is-allowed" : "is-restricted"}">
            <div>
              <strong>${escapeHtml(page.name)}</strong>
              <small>${escapeHtml(page.purpose)}</small>
            </div>
            <span class="access-tag">${allowed ? "ALLOWED" : "RESTRICTED"}</span>
          </div>
        `;
      }).join("");
    }

    roleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        roleBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderRole(btn.dataset.role);
      });
    });

    renderRole("admin");
  }

  /* ========================================================================
     7. 8 FUNCTIONAL MODULES EXPLORER (Section 6)
     ======================================================================== */

  function initModulesExplorer() {
    const modTabs = Array.from(document.querySelectorAll(".mod-tab"));
    const panel = document.getElementById("module-detail-panel");

    function renderModule(modKey) {
      const mod = MODULES_DATA[modKey];
      if (!mod) return;

      const tableHtml = mod.tableRows.length
        ? `
          <div class="sub-panel" style="margin-top: 1rem;">
            <h4>${escapeHtml(mod.tableTitle)}</h4>
            <div class="table-scroll">
              <table class="compact-table">
                <tbody>
                  ${mod.tableRows
                    .map(
                      ([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        `
        : "";

      panel.innerHTML = `
        <div class="card-head">
          <span class="section-kicker">${escapeHtml(mod.badge)}</span>
          <h3>${escapeHtml(mod.title)}</h3>
        </div>
        <p class="muted-intro"><strong>Objective:</strong> ${escapeHtml(mod.objective)}</p>
        <div class="module-meta-grid">
          <div class="sub-panel">
            <h4>Required Features</h4>
            <ul class="bullet-list">
              ${mod.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
            </ul>
          </div>
          <div class="sub-panel">
            <h4>Expected Behaviour &amp; Rules</h4>
            <ul class="bullet-list">
              ${mod.behaviour.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
          </div>
        </div>
        ${tableHtml}
      `;
    }

    modTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        modTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        renderModule(tab.dataset.module);
      });
    });

    renderModule("m1");
  }

  /* ========================================================================
     8. API DIRECTORY FILTER, MILESTONES, TESTING & RUBRIC
     ======================================================================== */

  function initApiDirectory() {
    let activeMethod = "ALL";
    const searchInput = document.getElementById("api-search");
    const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
    const tbody = document.getElementById("api-table-body");

    function renderApiRows() {
      const q = searchInput.value.trim().toLowerCase();
      const rows = API_ENDPOINTS.filter((ep) => {
        const matchMethod = activeMethod === "ALL" || ep.method === activeMethod;
        const matchQuery =
          !q ||
          ep.path.toLowerCase().includes(q) ||
          ep.desc.toLowerCase().includes(q) ||
          ep.module.toLowerCase().includes(q);
        return matchMethod && matchQuery;
      });

      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="4">No endpoints match your filter criteria.</td></tr>`;
        return;
      }

      tbody.innerHTML = rows
        .map(
          (ep) => `
            <tr>
              <td><span class="method-badge method-${ep.method}">${ep.method}</span></td>
              <td><code>${escapeHtml(ep.path)}</code></td>
              <td>${escapeHtml(ep.desc)}</td>
              <td>${escapeHtml(ep.module)}</td>
            </tr>
          `
        )
        .join("");
    }

    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        activeMethod = chip.dataset.method;
        filterChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderApiRows();
      });
    });

    searchInput.addEventListener("input", renderApiRows);
    renderApiRows();
  }

  function renderStaticSpecSections() {
    // 7 Milestones
    document.getElementById("milestones-grid").innerHTML = MILESTONES_DATA.map(
      (m) => `
        <article class="milestone-card">
          <span>${escapeHtml(m.num)}</span>
          <h4>${escapeHtml(m.title)}</h4>
          <ul class="mini-list">
            ${m.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>
      `
    ).join("");

    // 12 Testing Checklist Items
    const checklistEl = document.getElementById("testing-checklist");
    const progressEl = document.getElementById("testing-progress-badge");

    checklistEl.innerHTML = TESTING_ITEMS.map(
      (item, idx) => `
        <li>
          <label>
            <input type="checkbox" class="test-check" data-idx="${idx}">
            <span>${escapeHtml(item)}</span>
          </label>
        </li>
      `
    ).join("");

    function updateTestProgress() {
      const checks = Array.from(checklistEl.querySelectorAll(".test-check"));
      const checkedCount = checks.filter((c) => c.checked).length;
      progressEl.textContent = `${checkedCount} / ${checks.length} Verified`;
      checks.forEach((c) => c.closest("label").classList.toggle("is-checked", c.checked));
    }

    checklistEl.addEventListener("change", updateTestProgress);

    // Evaluation Rubric Bars
    document.getElementById("rubric-bars").innerHTML = RUBRIC_DATA.map(
      (row) => `
        <div class="rubric-row">
          <div class="rubric-row-head">
            <span>${escapeHtml(row.label)}</span>
            <span>${row.weight}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${row.weight * 4}%;"></div>
          </div>
        </div>
      `
    ).join("");

    // Final Deliverables
    document.getElementById("deliverables-body").innerHTML = DELIVERABLES_DATA.map(
      ([num, title, desc]) => `
        <tr>
          <td><strong>${num}</strong></td>
          <td>${escapeHtml(title)}</td>
          <td>${escapeHtml(desc)}</td>
        </tr>
      `
    ).join("");
  }

  /* ========================================================================
     9. BOOTSTRAP
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initSimulator();
    initRbacExplorer();
    initModulesExplorer();
    initApiDirectory();
    renderStaticSpecSections();
  });
})();
