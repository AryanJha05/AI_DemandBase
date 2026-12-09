import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Download, ArrowLeft, RefreshCw } from "lucide-react";
import apiClient, { publicApiClient } from "../api/client";
import IntentBadge from "../components/IntentBadge";
import { ErrorAlert, SuccessAlert } from "../components/StateBlocks";

/**
 * Module 4: Demonstration Business Website for a fictional company selling Jewellery ERP software ("SwarnaERP").
 * Contains Homepage, Product page, Pricing page, About page, Contact page, and Brochure download option.
 * Every interaction dispatches a real POST /api/activities event to the MarketPulse backend.
 */
const SESSION_STORAGE_KEY = "marketpulse_demo_session_id";
const COMPANY_STORAGE_KEY = "marketpulse_demo_company_id";

function getOrCreateDemoSessionId() {
  const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (existing) return existing;
  const fresh = `demo_sess_${Date.now().toString(36)}`;
  sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
  return fresh;
}

export default function DemoSitePage() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    () => sessionStorage.getItem(COMPANY_STORAGE_KEY) || ""
  );
  const [sessionId, setSessionId] = useState(() => getOrCreateDemoSessionId());
  const [activePage, setActivePage] = useState("home");
  const [trackingLog, setTrackingLog] = useState([]);
  const [liveScore, setLiveScore] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [enquiry, setEnquiry] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    createLead: true
  });

  useEffect(() => {
    async function loadDemoCompanies() {
      try {
        const { data } = await publicApiClient.get("/activities/demo-companies");
        const list = data.companies || [];
        setCompanies(list);
        const savedId = sessionStorage.getItem(COMPANY_STORAGE_KEY);
        const validSaved = list.find((c) => c._id === savedId);
        if (validSaved) {
          setSelectedCompanyId(validSaved._id);
        } else if (list.length > 0) {
          setSelectedCompanyId(list[0]._id);
          sessionStorage.setItem(COMPANY_STORAGE_KEY, list[0]._id);
        }
      } catch (err) {
        setError(err.message);
      }
    }
    loadDemoCompanies();
  }, []);

  const trackEvent = useCallback(
    async (eventType, visitedPage, extra = {}) => {
      if (!selectedCompanyId) return;
      try {
        const idempotencyKey = `${sessionId}:${eventType}:${visitedPage}:${Math.floor(Date.now() / 10000)}`;
        const { data } = await publicApiClient.post("/activities", {
          companyId: selectedCompanyId,
          visitorId: `visitor_${selectedCompanyId.slice(-6)}`,
          eventType,
          visitedPage,
          sessionId,
          idempotencyKey,
          ...extra
        });

        setTrackingLog((prev) => [
          {
            id: Date.now() + Math.random(),
            message: data.message,
            duplicate: Boolean(data.duplicatePrevented),
            score: data.company?.intentScore
          },
          ...prev.slice(0, 7)
        ]);

        if (data.company) {
          setLiveScore({
            score: data.company.intentScore,
            classification: data.company.intentClassification,
            name: data.company.companyName
          });
        }
        return data;
      } catch (err) {
        setError(err.message);
        return null;
      }
    },
    [selectedCompanyId, sessionId]
  );

  function navigateDemoPage(pageKey, eventType, path) {
    setActivePage(pageKey);
    if (eventType) {
      trackEvent(eventType, path);
    }
  }

  async function handleBrochureDownload() {
    await trackEvent("brochure_download", "/resources/swarna-erp-brochure.txt");
    const content = [
      "SwarnaERP — Jewellery Business ERP Brochure",
      "Modules: Bullion Rate Sync, Karigar Job Work, BIS Hallmarking, Barcode Inventory, Multi-Branch POS",
      "Built for Jewellery Manufacturers, Wholesalers & Retailers."
    ].join("\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SwarnaERP-Jewellery-Brochure.txt";
    a.click();
    URL.revokeObjectURL(url);
    setSuccess("Brochure downloaded and tracked in MarketPulse backend.");
  }

  async function handleEnquirySubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const res = await trackEvent("contact_submission", "/contact", {
      createLead: enquiry.createLead,
      enquiryName: enquiry.name,
      enquiryEmail: enquiry.email,
      enquiryPhone: enquiry.phone,
      enquiryMessage: enquiry.message
    });
    if (res) {
      setSuccess(
        res.createdLead
          ? "Enquiry submitted, activity scored, and a new Lead was automatically created in MarketPulse!"
          : "Enquiry submitted and recorded in MarketPulse."
      );
      setEnquiry({ name: "", email: "", phone: "", message: "", createLead: true });
    }
  }

  function startNewSession() {
    const nextSession = `demo_sess_${Date.now().toString(36)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, nextSession);
    setSessionId(nextSession);
    trackEvent("repeated_visit", `/demo/${activePage}`);
  }

  return (
    <div className="demo-site-shell">
      {/* MarketPulse Live Tracking Instrumentation Bar */}
      <div className="demo-tracker-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link to="/dashboard" style={{ color: "#93c5fd", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
            <ArrowLeft size={14} /> Back to MarketPulse
          </Link>
          <span>|</span>
          <label htmlFor="demo-company-select">Simulated Visitor Company:</label>
          <select
            id="demo-company-select"
            className="select"
            style={{ width: "auto", padding: "0.28rem 0.55rem", fontSize: "0.82rem" }}
            value={selectedCompanyId}
            onChange={(e) => {
              const nextId = e.target.value;
              sessionStorage.setItem(COMPANY_STORAGE_KEY, nextId);
              setSelectedCompanyId(nextId);
              setLiveScore(null);
            }}
          >
            {companies.map((c) => (
              <option key={c._id} value={c._id}>{c.companyName} ({c.location})</option>
            ))}
          </select>
          <button type="button" className="btn btn-sm btn-secondary" onClick={startNewSession}>
            <RefreshCw size={13} /> Simulate Return Visit (+10)
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Session: {sessionId}</span>
          {liveScore && <IntentBadge score={liveScore.score} classification={liveScore.classification} />}
        </div>
      </div>

      {/* Fictional Jewellery ERP Demo Website Header */}
      <header className="demo-nav">
        <div>
          <strong style={{ fontSize: "1.15rem", color: "#78350f" }}>SwarnaERP</strong>
          <span style={{ display: "block", fontSize: "0.78rem", color: "#78716c" }}>
            Cloud ERP Software for Jewellery Manufacturers, Wholesalers &amp; Retailers
          </span>
        </div>

        <nav className="demo-nav-links" aria-label="Demo ERP site navigation">
          <button type="button" className={`demo-nav-btn ${activePage === "home" ? "is-active" : ""}`} onClick={() => navigateDemoPage("home", "homepage_visit", "/")}>
            Homepage (+5)
          </button>
          <button type="button" className={`demo-nav-btn ${activePage === "product" ? "is-active" : ""}`} onClick={() => navigateDemoPage("product", "product_visit", "/products/jewellery-erp")}>
            Product (+10)
          </button>
          <button type="button" className={`demo-nav-btn ${activePage === "pricing" ? "is-active" : ""}`} onClick={() => navigateDemoPage("pricing", "pricing_visit", "/pricing")}>
            Pricing (+20)
          </button>
          <button type="button" className={`demo-nav-btn ${activePage === "about" ? "is-active" : ""}`} onClick={() => setActivePage("about")}>
            About
          </button>
          <button type="button" className={`demo-nav-btn ${activePage === "contact" ? "is-active" : ""}`} onClick={() => setActivePage("contact")}>
            Contact Form (+30)
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleBrochureDownload}>
            <Download size={14} /> Brochure (+15)
          </button>
        </nav>
      </header>

      <div className="demo-container">
        <ErrorAlert message={error} onDismiss={() => setError("")} />
        <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

        {activePage === "home" && (
          <div>
            <div className="demo-hero">
              <h1 style={{ margin: "0 0 0.6rem" }}>Purpose-Built ERP for Modern Jewellery Enterprises</h1>
              <p style={{ margin: "0 0 1.15rem", color: "#d6d3d1", maxWidth: "62ch" }}>
                Unify bullion rate tracking, karigar job-work accounting, BIS HUID hallmarking compliance, barcode stock tagging, and multi-showroom GST billing in one cloud platform.
              </p>
              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                <button type="button" className="btn btn-primary" onClick={() => navigateDemoPage("product", "product_visit", "/products/jewellery-erp")}>
                  Explore ERP Modules
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleBrochureDownload}>
                  Download Product Brochure
                </button>
              </div>
            </div>

            <div className="demo-cards-3">
              <div className="card">
                <h3>Manufacturers</h3>
                <p style={{ color: "#57534e" }}>Manage goldsmith metal issue/receipt, wastage tolerances, and batch casting loss.</p>
              </div>
              <div className="card">
                <h3>Wholesalers</h3>
                <p style={{ color: "#57534e" }}>Track purity-wise stock ledgers, approval memos, and B2B order fulfillment.</p>
              </div>
              <div className="card">
                <h3>Retail Showrooms</h3>
                <p style={{ color: "#57534e" }}>Fast RFID/barcode POS billing, old-gold exchange, and automated rate locks.</p>
              </div>
            </div>
          </div>
        )}

        {activePage === "product" && (
          <div className="card">
            <h2>SwarnaERP Core Product Suite</h2>
            <p style={{ color: "#57534e" }}>Every click to this Product page records a <code>product_visit</code> (+10 intent points) in MarketPulse.</p>
            <div className="demo-cards-3">
              <div className="kpi-card"><span>Inventory &amp; RFID</span><strong>Real-Time Tagging</strong><p style={{ fontSize: "0.84rem" }}>Gross/net weight, stone weight, and purity tracking per SKU.</p></div>
              <div className="kpi-card"><span>Karigar &amp; Melting</span><strong>Loss Reconciliation</strong><p style={{ fontSize: "0.84rem" }}>End-to-end artisan issue, return, and purity assaying workflows.</p></div>
              <div className="kpi-card"><span>Compliance</span><strong>BIS HUID &amp; GST</strong><p style={{ fontSize: "0.84rem" }}>Automated e-invoicing, HSN reporting, and hallmark audit logs.</p></div>
            </div>
          </div>
        )}

        {activePage === "pricing" && (
          <div className="card">
            <h2>SwarnaERP Licensing Plans</h2>
            <p style={{ color: "#57534e" }}>Viewing this Pricing page records a high-signal <code>pricing_visit</code> (+20 intent points).</p>
            <div className="demo-cards-3">
              <div className="kpi-card"><span>Retail Starter</span><strong>$199 / mo</strong><p style={{ fontSize: "0.84rem" }}>Up to 2 showrooms, POS billing, barcode tagging.</p></div>
              <div className="kpi-card"><span>Growth Wholesale</span><strong>$499 / mo</strong><p style={{ fontSize: "0.84rem" }}>Up to 10 branches, karigar ledger, approval memos.</p></div>
              <div className="kpi-card"><span>Enterprise Suite</span><strong>Custom</strong><p style={{ fontSize: "0.84rem" }}>Unlimited factories/showrooms, API &amp; ERP migration.</p></div>
            </div>
          </div>
        )}

        {activePage === "about" && (
          <div className="card">
            <h2>About SwarnaERP (Demonstration Business)</h2>
            <p style={{ color: "#57534e" }}>
              SwarnaERP is the Module 4 demonstration website representing a B2B software vendor selling ERP solutions to jewellery businesses. Its page visits, brochure downloads, and enquiry submissions feed real activity events into the MarketPulse backend API.
            </p>
          </div>
        )}

        {activePage === "contact" && (
          <div className="card">
            <h2>Request a SwarnaERP Demo (Enquiry Form)</h2>
            <p style={{ color: "#57534e" }}>Submitting this form records <code>contact_submission</code> (+30 pts) and optionally creates a Lead in MarketPulse.</p>
            <form onSubmit={handleEnquirySubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Your Name *</label>
                  <input className="input" required value={enquiry.name} onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Work Email *</label>
                  <input type="email" className="input" required value={enquiry.email} onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input className="input" value={enquiry.phone} onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })} />
                </div>
                <div className="form-field" style={{ justifyContent: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginTop: "1.25rem" }}>
                    <input type="checkbox" checked={enquiry.createLead} onChange={(e) => setEnquiry({ ...enquiry, createLead: e.target.checked })} />
                    Automatically create a Sales Lead on submission
                  </label>
                </div>
                <div className="form-field full">
                  <label>Enquiry Details *</label>
                  <textarea className="textarea" rows={3} required value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} placeholder="Tell us about your showrooms or manufacturing units..." />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>Submit Enquiry (+30 pts)</button>
            </form>
          </div>
        )}

        {/* Live Tracking Feed */}
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <div className="card-header">
            <h3>Live MarketPulse Tracker Events (Real Backend Responses)</h3>
          </div>
          {trackingLog.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              Click Homepage, Product, Pricing, Brochure, or submit an Enquiry above to send live tracking events to <code>POST /api/activities</code>.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "0.35rem", fontSize: "0.86rem" }}>
              {trackingLog.map((item) => (
                <li key={item.id} style={{ color: item.duplicate ? "var(--med-fg)" : "var(--high-fg)" }}>
                  {item.message} {typeof item.score === "number" ? `(Updated Company Score: ${item.score}/100)` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
