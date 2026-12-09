import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Sparkles, Eye, Edit2, Archive, Trash2 } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { CAMPAIGN_STATUSES, COMPANY_SIZES, formatDate } from "../utils/formatters";
import IntentBadge from "../components/IntentBadge";
import Modal from "../components/Modal";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

function createDefaultCampaignForm() {
  return {
    campaignName: "",
    description: "",
    targetIndustry: "Jewellery",
    targetLocation: "India",
    minIntentScore: 60,
    targetSizes: ["Medium", "Large"],
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    status: "Active",
    targetAccountGoal: 2
  };
}

export default function CampaignsPage() {
  const { user } = useAuth();
  const canManage = ["admin", "marketing_manager"].includes(user?.role);

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewMatches, setPreviewMatches] = useState(null);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState([]);
  const [aiCopy, setAiCopy] = useState(null);
  const [form, setForm] = useState(createDefaultCampaignForm);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.get("/campaigns");
      setCampaigns(data.campaigns || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  function openCreateModal() {
    setEditingId(null);
    setForm(createDefaultCampaignForm());
    setPreviewMatches(null);
    setSelectedCompanyIds([]);
    setAiCopy(null);
    setModalOpen(true);
  }

  function openEditModal(c) {
    setEditingId(c._id);
    setForm({
      campaignName: c.campaignName,
      description: c.description,
      targetIndustry: c.targetIndustry || "",
      targetLocation: c.targetLocation || "",
      minIntentScore: c.minIntentScore ?? 0,
      targetSizes: c.targetSizes || [],
      startDate: c.startDate ? new Date(c.startDate).toISOString().slice(0, 10) : "",
      endDate: c.endDate ? new Date(c.endDate).toISOString().slice(0, 10) : "",
      status: c.status || "Draft",
      targetAccountGoal: c.targetAccountGoal ?? 2
    });
    setPreviewMatches(null);
    setSelectedCompanyIds([]);
    setAiCopy(null);
    setModalOpen(true);
  }

  function toggleSize(sz) {
    setForm((prev) => ({
      ...prev,
      targetSizes: prev.targetSizes.includes(sz)
        ? prev.targetSizes.filter((s) => s !== sz)
        : [...prev.targetSizes, sz]
    }));
  }

  function toggleSelectedCompany(companyId) {
    setSelectedCompanyIds((prev) =>
      prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId]
    );
  }

  async function handlePreviewAudience() {
    try {
      const { data } = await apiClient.post("/campaigns/preview-audience", {
        targetIndustry: form.targetIndustry,
        targetLocation: form.targetLocation,
        minIntentScore: form.minIntentScore,
        targetSizes: form.targetSizes
      });
      const list = data.companies || [];
      setPreviewMatches(list);
      setSelectedCompanyIds(list.map((c) => c._id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGenerateAiCopy() {
    try {
      const { data } = await apiClient.post("/ai/campaign-copy", {
        campaignName: form.campaignName,
        targetIndustry: form.targetIndustry,
        targetLocation: form.targetLocation,
        minIntentScore: form.minIntentScore
      });
      setAiCopy(data);
      setForm((prev) => ({
        ...prev,
        campaignName: prev.campaignName || data.suggestedTitle,
        description: data.description
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveCampaign(e) {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (previewMatches) {
        payload.selectedCompanyIds = selectedCompanyIds;
      }
      if (editingId) {
        await apiClient.put(`/campaigns/${editingId}`, payload);
        setSuccess("Campaign updated successfully.");
      } else {
        await apiClient.post("/campaigns", payload);
        setSuccess("Campaign created and target accounts matched.");
      }
      setModalOpen(false);
      setPreviewMatches(null);
      setAiCopy(null);
      loadCampaigns();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleArchiveOrDelete(c, archive = true) {
    if (!window.confirm(`${archive ? "Archive" : "Delete"} campaign "${c.campaignName}"?`)) return;
    try {
      await apiClient.delete(`/campaigns/${c._id}${archive ? "?archive=true" : ""}`);
      setSuccess(`Campaign ${archive ? "archived" : "deleted"}.`);
      loadCampaigns();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Marketing Campaigns</h1>
          <p>Target accounts by industry, geography, company size, and buying intent threshold.</p>
        </div>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Create Campaign
          </button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      {loading ? (
        <LoadingState />
      ) : campaigns.length === 0 ? (
        <EmptyState title="No marketing campaigns yet" />
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {campaigns.map((c) => (
            <div key={c._id} className="card">
              <div className="card-header">
                <div>
                  <Link to={`/campaigns/${c._id}`} style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                    {c.campaignName}
                  </Link>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                    {formatDate(c.startDate)} – {formatDate(c.endDate)} · Criteria: {c.targetIndustry || "Any"} · {c.targetLocation || "Any"} · Intent &ge; {c.minIntentScore} · Sizes: {c.targetSizes?.join(", ") || "All"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                  <span className={`badge ${c.status === "Active" ? "badge-high" : "badge-blue"}`}>{c.status}</span>
                  <Link to={`/campaigns/${c._id}`} className="btn btn-sm btn-secondary">
                    <Eye size={13} /> Details
                  </Link>
                  {canManage && (
                    <>
                      <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEditModal(c)} title="Edit Campaign">
                        <Edit2 size={13} />
                      </button>
                      <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleArchiveOrDelete(c, true)} title="Archive Campaign">
                        <Archive size={13} />
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleArchiveOrDelete(c, false)} title="Delete Campaign">
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              <p style={{ margin: "0 0 0.9rem", color: "var(--text-secondary)" }}>{c.description}</p>
              <div className="kpi-grid" style={{ marginBottom: 0 }}>
                <div className="kpi-card"><span>Targeted Companies</span><strong>{c.analytics?.totalTargetedCompanies ?? 0}</strong></div>
                <div className="kpi-card"><span>Contacts Targeted</span><strong>{c.analytics?.totalContactsTargeted ?? 0}</strong></div>
                <div className="kpi-card"><span>Enquiries</span><strong>{c.analytics?.numberOfEnquiries ?? 0}</strong></div>
                <div className="kpi-card"><span>Conversion Rate</span><strong>{c.analytics?.campaignConversionRate ?? 0}%</strong></div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} title={editingId ? "Edit ABM Campaign" : "Create ABM Campaign"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSaveCampaign}>
          <div className="form-grid">
            <div className="form-field full">
              <label>Campaign Name *</label>
              <input className="input" required value={form.campaignName} onChange={(e) => setForm({ ...form, campaignName: e.target.value })} placeholder="e.g., Jewellery ERP India Q4" />
            </div>
            <div className="form-field full">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label>Campaign Objective / Description *</label>
                <button type="button" className="btn btn-sm btn-secondary" onClick={handleGenerateAiCopy}>
                  <Sparkles size={13} /> AI Generate Copy
                </button>
              </div>
              <textarea className="textarea" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              {aiCopy && (
                <small style={{ color: "var(--primary)" }}>Suggested Subject ({aiCopy.mode}): {aiCopy.emailSubject}</small>
              )}
            </div>
            <div className="form-field">
              <label>Target Industry</label>
              <input className="input" value={form.targetIndustry} onChange={(e) => setForm({ ...form, targetIndustry: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Target Location</label>
              <input className="input" value={form.targetLocation} onChange={(e) => setForm({ ...form, targetLocation: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Minimum Intent Score ({form.minIntentScore})</label>
              <input type="range" min="0" max="100" step="5" value={form.minIntentScore} onChange={(e) => setForm({ ...form, minIntentScore: Number(e.target.value) })} />
            </div>
            <div className="form-field">
              <label>Company Sizes</label>
              <div style={{ display: "flex", gap: "0.75rem", paddingTop: "0.35rem" }}>
                {COMPANY_SIZES.map((sz) => (
                  <label key={sz} style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontWeight: 400 }}>
                    <input type="checkbox" checked={form.targetSizes.includes(sz)} onChange={() => toggleSize(sz)} /> {sz}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-field">
              <label>Start Date *</label>
              <input type="date" className="input" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="form-field">
              <label>End Date *</label>
              <input type="date" className="input" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {CAMPAIGN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Target Account Goal</label>
              <input type="number" min="1" className="input" value={form.targetAccountGoal} onChange={(e) => setForm({ ...form, targetAccountGoal: Number(e.target.value) })} />
            </div>
          </div>

          <div style={{ marginTop: "0.85rem" }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handlePreviewAudience}>
              Preview &amp; Select Matching Companies
            </button>
            {previewMatches && (
              <div style={{ marginTop: "0.65rem", background: "var(--bg-page)", padding: "0.75rem", borderRadius: "6px", border: "1px solid var(--border)" }}>
                <strong>Matched Accounts ({selectedCompanyIds.length} of {previewMatches.length} selected):</strong>
                {previewMatches.length === 0 ? (
                  <p style={{ margin: "0.3rem 0 0", fontSize: "0.83rem" }}>No accounts match current criteria.</p>
                ) : (
                  <ul style={{ margin: "0.4rem 0 0", paddingLeft: 0, listStyle: "none", display: "grid", gap: "0.35rem", fontSize: "0.84rem" }}>
                    {previewMatches.map((m) => (
                      <li key={m._id}>
                        <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", cursor: "pointer" }}>
                          <input
                            type="checkbox"
                            checked={selectedCompanyIds.includes(m._id)}
                            onChange={() => toggleSelectedCompany(m._id)}
                          />
                          <span>{m.companyName} ({m.location}, {m.companySize}) —</span>
                          <IntentBadge score={m.intentScore} />
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? "Update Campaign" : "Launch Campaign"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
