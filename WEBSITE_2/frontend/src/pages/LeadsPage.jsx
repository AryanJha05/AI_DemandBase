import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, MessageSquare, Trash2 } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { LEAD_STAGES, formatCurrency, formatDate, formatDateTime } from "../utils/formatters";
import IntentBadge from "../components/IntentBadge";
import Modal from "../components/Modal";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

export default function LeadsPage() {
  const { user } = useAuth();
  const isManagerOrAdmin = ["admin", "sales_manager"].includes(user?.role);

  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [reps, setReps] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create Lead Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    companyId: "",
    contactId: "",
    assignedTo: "",
    status: "New",
    estimatedValue: 25000,
    followUpDate: ""
  });

  // Notes Modal
  const [notesLead, setNotesLead] = useState(null);
  const [noteText, setNoteText] = useState("");

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const requests = [
        apiClient.get("/leads", { params: { status: statusFilter } }),
        apiClient.get("/companies", { params: { limit: 100 } }),
        apiClient.get("/contacts", { params: { limit: 100 } })
      ];
      if (isManagerOrAdmin) {
        requests.push(apiClient.get("/users"));
      }
      const [leadsRes, compRes, contRes, usersRes] = await Promise.all(requests);
      setLeads(leadsRes.data.leads || []);
      setCompanies(compRes.data.companies || []);
      setContacts(contRes.data.contacts || []);
      if (usersRes) {
        setReps((usersRes.data.users || []).filter((u) => ["sales_rep", "sales_manager"].includes(u.role)));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, isManagerOrAdmin]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  async function handleCreateLead(e) {
    e.preventDefault();
    try {
      await apiClient.post("/leads", {
        ...form,
        contactId: form.contactId || undefined,
        assignedTo: form.assignedTo || undefined,
        followUpDate: form.followUpDate || undefined
      });
      setSuccess("Lead created successfully.");
      setCreateOpen(false);
      setForm({ title: "", companyId: "", contactId: "", assignedTo: "", status: "New", estimatedValue: 25000, followUpDate: "" });
      loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStageChange(leadId, newStage) {
    try {
      await apiClient.put(`/leads/${leadId}`, { status: newStage });
      setSuccess(`Lead stage updated to ${newStage}.`);
      loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteText.trim() || !notesLead) return;
    try {
      const { data } = await apiClient.post(`/leads/${notesLead._id}/notes`, { text: noteText });
      setNotesLead({ ...notesLead, notes: data.notes });
      setNoteText("");
      setSuccess("Note added.");
      loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteLead(lead) {
    if (!window.confirm(`Delete lead "${lead.title}"?`)) return;
    try {
      await apiClient.delete(`/leads/${lead._id}`);
      setSuccess("Lead deleted.");
      loadLeads();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Leads Pipeline</h1>
          <p>Track sales opportunities across all 7 lifecycle stages (New &rarr; Converted / Lost).</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setForm((f) => ({ ...f, companyId: companies[0]?._id || "" }));
            setCreateOpen(true);
          }}
        >
          <Plus size={16} /> Create Lead
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      <div className="card">
        <div className="toolbar">
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Lead Stages</option>
            {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : leads.length === 0 ? (
          <EmptyState title="No leads found" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Opportunity</th>
                  <th>Company &amp; Intent</th>
                  <th>Contact</th>
                  <th>Assigned Rep</th>
                  <th>Est. Value</th>
                  <th>Follow-Up</th>
                  <th>Stage</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <strong>{lead.title}</strong>
                      <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>Source: {lead.source}</div>
                    </td>
                    <td>
                      {lead.companyId ? (
                        <div>
                          <Link to={`/companies/${lead.companyId._id}`}><strong>{lead.companyId.companyName}</strong></Link>
                          <div style={{ marginTop: "0.2rem" }}>
                            <IntentBadge score={lead.companyId.intentScore} classification={lead.companyId.intentClassification} />
                          </div>
                        </div>
                      ) : "—"}
                    </td>
                    <td>{lead.contactId ? `${lead.contactId.firstName} ${lead.contactId.lastName}` : "—"}</td>
                    <td>{lead.assignedTo?.name || "Unassigned"}</td>
                    <td>{formatCurrency(lead.estimatedValue)}</td>
                    <td>{formatDate(lead.followUpDate)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ minWidth: "130px" }}
                        value={lead.status}
                        onChange={(e) => handleStageChange(lead._id, e.target.value)}
                        aria-label={`Stage for ${lead.title}`}
                      >
                        {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setNotesLead(lead)}>
                          <MessageSquare size={13} /> ({lead.notes?.length || 0})
                        </button>
                        {isManagerOrAdmin && (
                          <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteLead(lead)}>
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={createOpen} title="Create Sales Lead" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreateLead}>
          <div className="form-grid">
            <div className="form-field full">
              <label>Lead Title *</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., ABC Jewellery — ERP Rollout" />
            </div>
            <div className="form-field">
              <label>Company *</label>
              <select className="select" required value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
                <option value="">Select company...</option>
                {companies.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Contact</label>
              <select className="select" value={form.contactId} onChange={(e) => setForm({ ...form, contactId: e.target.value })}>
                <option value="">Optional contact...</option>
                {contacts
                  .filter((ct) => !form.companyId || String(ct.companyId?._id || ct.companyId) === form.companyId)
                  .map((ct) => <option key={ct._id} value={ct._id}>{ct.firstName} {ct.lastName} ({ct.designation})</option>)}
              </select>
            </div>
            {isManagerOrAdmin && (
              <div className="form-field">
                <label>Assign Sales Rep</label>
                <select className="select" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                  <option value="">Unassigned / Auto</option>
                  {reps.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
                </select>
              </div>
            )}
            <div className="form-field">
              <label>Estimated Value (USD)</label>
              <input type="number" min="0" className="input" value={form.estimatedValue} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} />
            </div>
            <div className="form-field">
              <label>Initial Stage</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {LEAD_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Follow-Up Date</label>
              <input type="date" className="input" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Lead</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(notesLead)} title={`Lead Notes — ${notesLead?.title || ""}`} onClose={() => setNotesLead(null)}>
        <form onSubmit={handleAddNote} style={{ marginBottom: "1rem" }}>
          <div className="form-field" style={{ marginBottom: "0.6rem" }}>
            <label>Add Interaction Note</label>
            <textarea className="textarea" rows={3} required value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Record call notes, objection handling, or next steps..." />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">Add Note</button>
        </form>
        <div style={{ display: "grid", gap: "0.5rem" }}>
          {(notesLead?.notes || []).length === 0 ? (
            <p style={{ color: "var(--text-muted)", margin: 0 }}>No notes recorded yet.</p>
          ) : (
            notesLead.notes.map((n, idx) => (
              <div key={n._id || idx} style={{ padding: "0.65rem", background: "var(--bg-page)", borderRadius: "6px", border: "1px solid var(--border)" }}>
                <p style={{ margin: "0 0 0.25rem" }}>{n.text}</p>
                <small style={{ color: "var(--text-muted)" }}>{n.authorName || "Team Member"} · {formatDateTime(n.createdAt)}</small>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
