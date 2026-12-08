import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Edit2 } from "lucide-react";
import apiClient from "../api/client";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

const EMPTY_CONTACT = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  designation: "",
  companyId: ""
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CONTACT);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [contactsRes, companiesRes] = await Promise.all([
        apiClient.get("/contacts", { params: { search, companyId: companyFilter, page, limit: 12 } }),
        apiClient.get("/companies", { params: { limit: 100 } })
      ]);
      setContacts(contactsRes.data.contacts || []);
      setPagination(contactsRes.data.pagination);
      setCompanies(companiesRes.data.companies || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, companyFilter, page]);

  useEffect(() => {
    const t = setTimeout(loadData, 250);
    return () => clearTimeout(t);
  }, [loadData]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_CONTACT, companyId: companies[0]?._id || "" });
    setModalOpen(true);
  }

  function openEdit(ct) {
    setEditingId(ct._id);
    setForm({
      firstName: ct.firstName,
      lastName: ct.lastName,
      email: ct.email,
      phone: ct.phone || "",
      designation: ct.designation,
      companyId: ct.companyId?._id || ct.companyId
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/contacts/${editingId}`, form);
        setSuccess("Contact updated successfully.");
      } else {
        await apiClient.post("/contacts", form);
        setSuccess("Contact created successfully.");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(ct) {
    if (!window.confirm(`Delete contact ${ct.firstName} ${ct.lastName}?`)) return;
    try {
      await apiClient.delete(`/contacts/${ct._id}`);
      setSuccess("Contact deleted.");
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Contacts Directory</h1>
          <p>Decision-makers and stakeholders associated with target companies.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Contact
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      <div className="card">
        <div className="toolbar">
          <input
            type="search"
            className="input search-box"
            placeholder="Search by name, email, or designation..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="select" value={companyFilter} onChange={(e) => { setCompanyFilter(e.target.value); setPage(1); }}>
            <option value="">All Companies</option>
            {companies.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : contacts.length === 0 ? (
          <EmptyState title="No contacts found" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((ct) => (
                  <tr key={ct._id}>
                    <td><strong>{ct.firstName} {ct.lastName}</strong></td>
                    <td>{ct.designation}</td>
                    <td>
                      {ct.companyId ? (
                        <Link to={`/companies/${ct.companyId._id}`}>{ct.companyId.companyName}</Link>
                      ) : "—"}
                    </td>
                    <td>{ct.email}</td>
                    <td>{ct.phone || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEdit(ct)}>
                          <Edit2 size={13} />
                        </button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(ct)}>
                          <Trash2 size={13} />
                        </button>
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

      <Modal isOpen={modalOpen} title={editingId ? "Edit Contact" : "Add Contact"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field">
              <label>First Name *</label>
              <input className="input" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Last Name *</label>
              <input className="input" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Email *</label>
              <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Designation *</label>
              <input className="input" required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Company *</label>
              <select className="select" required value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
                <option value="">Select company...</option>
                {companies.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? "Update Contact" : "Create Contact"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
