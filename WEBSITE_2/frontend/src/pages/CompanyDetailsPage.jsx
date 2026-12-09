import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Sparkles, UserPlus } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDateTime } from "../utils/formatters";
import IntentBadge from "../components/IntentBadge";
import Modal from "../components/Modal";
import { LoadingState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

export default function CompanyDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManageContacts = ["admin", "sales_manager", "sales_rep"].includes(user?.role);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Section 12.1 AI Summary
  const [aiSummary, setAiSummary] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Add Contact Modal
  const [contactModal, setContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    designation: ""
  });

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.get(`/companies/${id}`);
      setDetails(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleGenerateAiSummary() {
    setAiLoading(true);
    try {
      const { data } = await apiClient.get(`/ai/account-summary/${id}`);
      setAiSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  async function handleAddContact(e) {
    e.preventDefault();
    try {
      await apiClient.post("/contacts", { ...contactForm, companyId: id });
      setSuccess("Contact added to company.");
      setContactModal(false);
      setContactForm({ firstName: "", lastName: "", email: "", phone: "", designation: "" });
      loadDetails();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <LoadingState message="Loading company profile & activity timeline..." />;
  if (error && !details) return <ErrorAlert message={error} />;

  const { company, scoreBreakdown, rawScore, advancedSignals, contacts, leads, activities } = details;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/companies" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.84rem", marginBottom: "0.35rem" }}>
            <ArrowLeft size={14} /> Back to Companies
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <h1>{company.companyName}</h1>
            <IntentBadge score={company.intentScore} classification={company.intentClassification} />
          </div>
          <p>{company.industry} · {company.location} · {company.companySize} · {company.status}</p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleGenerateAiSummary} disabled={aiLoading}>
          <Sparkles size={15} /> {aiLoading ? "Summarizing..." : "AI Account Summary"}
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      {aiSummary && (
        <div className="card" style={{ marginBottom: "1.15rem", background: "var(--primary-soft)", borderColor: "#bfdbfe" }}>
          <strong style={{ display: "block", marginBottom: "0.25rem" }}>
            AI Account Summary ({aiSummary.mode})
          </strong>
          <p style={{ margin: 0 }}>{aiSummary.summary}</p>
        </div>
      )}

      {/* Firmographics + Intent Score Breakdown */}
      <div className="detail-grid" style={{ marginBottom: "1.15rem" }}>
        <div className="card">
          <div className="card-header">
            <h2>Intent Score Breakdown (Module 5)</h2>
            <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Raw: {rawScore} pts &rarr; Normalized: <strong>{company.intentScore}/100</strong>
            </span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Rule</th>
                  <th>Count</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {scoreBreakdown.map((row) => (
                  <tr key={row.eventType}>
                    <td>{row.label}</td>
                    <td>+{row.unitPoints}</td>
                    <td>{row.count}</td>
                    <td><strong>{row.totalPoints}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Account Details &amp; Advanced Signals</h2>
          </div>
          <div style={{ display: "grid", gap: "0.55rem", fontSize: "0.88rem" }}>
            <div><strong>Website:</strong> {company.website || "—"}</div>
            <div><strong>Employees:</strong> {company.employeeCount}</div>
            <div><strong>Annual Revenue:</strong> {formatCurrency(company.annualRevenue)}</div>
            <div><strong>Assigned Rep:</strong> {company.assignedTo?.name || "Unassigned"}</div>
            <hr style={{ width: "100%", border: 0, borderTop: "1px solid var(--border)" }} />
            <strong>Section 12.4 Advanced Intent Signals:</strong>
            <div>Activity Frequency: <strong>{advancedSignals.activityFrequency}</strong> events</div>
            <div>Days Since Last Activity: <strong>{advancedSignals.daysSinceLastActivity ?? "N/A"}</strong></div>
            <div>Previous Lead Notes: <strong>{advancedSignals.previousInteractions}</strong></div>
            <div>Composite Priority Index: <strong>{advancedSignals.compositePriorityIndex}/100</strong></div>
          </div>
        </div>
      </div>

      {/* Contacts & Activity Timeline */}
      <div className="detail-grid">
        <div className="card">
          <div className="card-header">
            <h2>Associated Contacts ({contacts.length})</h2>
            {canManageContacts && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setContactModal(true)}>
                <UserPlus size={14} /> Add Contact
              </button>
            )}
          </div>
          {contacts.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No contacts added for this company yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Designation</th>
                    <th>Email / Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((ct) => (
                    <tr key={ct._id}>
                      <td><strong>{ct.firstName} {ct.lastName}</strong></td>
                      <td>{ct.designation}</td>
                      <td>
                        <div>{ct.email}</div>
                        <small style={{ color: "var(--text-muted)" }}>{ct.phone}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 style={{ margin: "1.25rem 0 0.65rem", fontSize: "1rem" }}>Leads ({leads.length})</h3>
          {leads.length === 0 ? (
            <p style={{ color: "var(--text-muted)", margin: 0 }}>No leads created yet.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.45rem" }}>
              {leads.map((l) => (
                <div key={l._id} style={{ display: "flex", justifyContent: "space-between", padding: "0.55rem 0.75rem", background: "var(--bg-page)", borderRadius: "6px" }}>
                  <div>
                    <strong>{l.title}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{formatCurrency(l.estimatedValue)}</div>
                  </div>
                  <span className="badge badge-blue">{l.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Website Activity Timeline ({activities.length})</h2>
          </div>
          {activities.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No visitor activities recorded yet. Use the Demo ERP Website to generate live tracking events.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.5rem", maxHeight: "420px", overflowY: "auto" }}>
              {activities.map((act) => (
                <div key={act._id} style={{ padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                  <div>
                    <strong style={{ fontSize: "0.86rem" }}>{act.eventType}</strong>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      Page: {act.visitedPage} · Session: {act.sessionId}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", fontSize: "0.78rem" }}>
                    <strong style={{ color: "var(--high-fg)" }}>+{act.pointsAwarded} pts</strong>
                    <div style={{ color: "var(--text-muted)" }}>{formatDateTime(act.occurredAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={contactModal} title="Add Company Contact" onClose={() => setContactModal(false)}>
        <form onSubmit={handleAddContact}>
          <div className="form-grid">
            <div className="form-field">
              <label>First Name *</label>
              <input className="input" required value={contactForm.firstName} onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Last Name *</label>
              <input className="input" required value={contactForm.lastName} onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Email *</label>
              <input type="email" className="input" required value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input className="input" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Designation *</label>
              <input className="input" required value={contactForm.designation} onChange={(e) => setContactForm({ ...contactForm, designation: e.target.value })} placeholder="e.g., CEO, IT Manager" />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setContactModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Contact</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
