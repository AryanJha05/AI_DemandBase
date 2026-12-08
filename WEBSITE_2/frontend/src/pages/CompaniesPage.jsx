import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Sparkles, Archive, Trash2, Edit2 } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { COMPANY_SIZES, COMPANY_STATUSES, formatCurrency } from "../utils/formatters";
import IntentBadge from "../components/IntentBadge";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

const EMPTY_COMPANY = {
  companyName: "",
  website: "",
  industry: "Jewellery",
  location: "",
  employeeCount: 50,
  annualRevenue: 10000000,
  companySize: "Medium",
  status: "Prospect"
};

export default function CompaniesPage() {
  const { user } = useAuth();
  const canEdit = ["admin", "sales_manager", "sales_rep"].includes(user?.role);
  const canDelete = ["admin", "sales_manager"].includes(user?.role);

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters & Debounced search
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [industry, setIndustry] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [companySize, setCompanySize] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortBy, setSortBy] = useState("intentScore");
  const [page, setPage] = useState(1);

  // Section 12.3 Natural Language Search
  const [nlQuery, setNlQuery] = useState("");
  const [nlResultInfo, setNlResultInfo] = useState(null);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COMPANY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.get("/companies", {
        params: {
          search: debouncedSearch,
          industry,
          location: locationFilter,
          companySize,
          status,
          sortBy,
          sortOrder: "desc",
          page,
          limit: 8
        }
      });
      setCompanies(data.companies || []);
      setPagination(data.pagination);
      setNlResultInfo(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, industry, locationFilter, companySize, status, sortBy, page]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  async function handleNaturalLanguageSearch(e) {
    e.preventDefault();
    if (!nlQuery.trim()) {
      loadCompanies();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data } = await apiClient.post("/ai/nl-search", { query: nlQuery });
      setCompanies(data.results || []);
      setPagination(null);
      setNlResultInfo(data.extractedFilters);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_COMPANY);
    setModalOpen(true);
  }

  function openEditModal(company) {
    setEditingId(company._id);
    setForm({
      companyName: company.companyName,
      website: company.website || "",
      industry: company.industry,
      location: company.location,
      employeeCount: company.employeeCount || 0,
      annualRevenue: company.annualRevenue || 0,
      companySize: company.companySize,
      status: company.status
    });
    setModalOpen(true);
  }

  async function handleSaveCompany(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await apiClient.put(`/companies/${editingId}`, form);
        setSuccess("Company updated successfully.");
      } else {
        await apiClient.post("/companies", form);
        setSuccess("Company created successfully.");
      }
      setModalOpen(false);
      loadCompanies();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchiveOrDelete(company, archive = true) {
    const label = archive ? "archive" : "permanently delete";
    if (!window.confirm(`Are you sure you want to ${label} ${company.companyName}?`)) return;
    try {
      await apiClient.delete(`/companies/${company._id}${archive ? "?archive=true" : ""}`);
      setSuccess(`Company ${archive ? "archived" : "deleted"} successfully.`);
      loadCompanies();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Companies &amp; Accounts</h1>
          <p>Centralized B2B account directory ranked by real-time buying intent score.</p>
        </div>
        {canEdit && (
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Add Company
          </button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      {/* Section 12.3 Natural Language Search */}
      <div className="card" style={{ marginBottom: "1rem" }}>
        <form onSubmit={handleNaturalLanguageSearch} className="toolbar" style={{ marginBottom: 0 }}>
          <Sparkles size={17} color="var(--primary)" />
          <input
            type="text"
            className="input search-box"
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            placeholder='Natural Language Search: e.g. "Show me jewellery companies in Mumbai with high buying intent"'
          />
          <button type="submit" className="btn btn-secondary">Ask AI Search</button>
          {nlResultInfo && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => { setNlQuery(""); loadCompanies(); }}>
              Clear NL Filter
            </button>
          )}
        </form>
        {nlResultInfo && (
          <p style={{ margin: "0.5rem 0 0", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Extracted filters: Industry=<strong>{nlResultInfo.industry || "Any"}</strong>, Location=<strong>{nlResultInfo.location || "Any"}</strong>, Intent=<strong>{nlResultInfo.intentTier || "Any"}</strong>, Size=<strong>{nlResultInfo.companySize || "Any"}</strong>
          </p>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div style={{ position: "relative", flex: 1, minWidth: "210px" }}>
            <Search size={15} style={{ position: "absolute", left: "10px", top: "11px", color: "var(--text-muted)" }} />
            <input
              type="search"
              className="input"
              style={{ paddingLeft: "2rem" }}
              placeholder="Search companies by name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select className="select" value={industry} onChange={(e) => { setIndustry(e.target.value); setPage(1); }}>
            <option value="All">All Industries</option>
            <option value="Jewellery">Jewellery</option>
            <option value="Diamond Trading">Diamond Trading</option>
          </select>

          <input
            type="text"
            className="input"
            placeholder="Filter location..."
            value={locationFilter}
            onChange={(e) => { setLocationFilter(e.target.value); setPage(1); }}
          />

          <select className="select" value={companySize} onChange={(e) => { setCompanySize(e.target.value); setPage(1); }}>
            <option value="All">All Sizes</option>
            {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <select className="select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="All">All Statuses</option>
            {COMPANY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="intentScore">Sort: Intent Score</option>
            <option value="annualRevenue">Sort: Annual Revenue</option>
            <option value="createdAt">Sort: Newest</option>
          </select>
        </div>

        {loading ? (
          <LoadingState message="Fetching companies..." />
        ) : companies.length === 0 ? (
          <EmptyState title="No companies match your filters" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Location</th>
                  <th>Size</th>
                  <th>Est. Revenue</th>
                  <th>Status</th>
                  <th>Intent Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <Link to={`/companies/${c._id}`}><strong>{c.companyName}</strong></Link>
                      {c.website && <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{c.website}</div>}
                    </td>
                    <td>{c.industry}</td>
                    <td>{c.location}</td>
                    <td>{c.companySize}</td>
                    <td>{formatCurrency(c.annualRevenue)}</td>
                    <td><span className="badge badge-blue">{c.status}</span></td>
                    <td><IntentBadge score={c.intentScore} classification={c.intentClassification} /></td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        {canEdit && (
                          <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEditModal(c)} title="Edit">
                            <Edit2 size={13} />
                          </button>
                        )}
                        {canDelete && (
                          <>
                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleArchiveOrDelete(c, true)} title="Archive">
                              <Archive size={13} />
                            </button>
                            <button type="button" className="btn btn-sm btn-danger" onClick={() => handleArchiveOrDelete(c, false)} title="Delete">
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} title={editingId ? "Edit Company" : "Add New Company"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSaveCompany}>
          <div className="form-grid">
            <div className="form-field">
              <label>Company Name *</label>
              <input className="input" required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Website</label>
              <input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Industry *</label>
              <input className="input" required value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Location *</label>
              <input className="input" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, Country" />
            </div>
            <div className="form-field">
              <label>Employee Count</label>
              <input type="number" min="0" className="input" value={form.employeeCount} onChange={(e) => setForm({ ...form, employeeCount: Number(e.target.value) })} />
            </div>
            <div className="form-field">
              <label>Annual Revenue (USD)</label>
              <input type="number" min="0" className="input" value={form.annualRevenue} onChange={(e) => setForm({ ...form, annualRevenue: Number(e.target.value) })} />
            </div>
            <div className="form-field">
              <label>Company Size</label>
              <select className="select" value={form.companySize} onChange={(e) => setForm({ ...form, companySize: e.target.value })}>
                {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {COMPANY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Company" : "Create Company"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
