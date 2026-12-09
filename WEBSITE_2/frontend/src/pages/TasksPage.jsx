import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { TASK_STATUSES, formatDate } from "../utils/formatters";
import Modal from "../components/Modal";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

function createDefaultTaskForm() {
  return {
    title: "",
    description: "",
    companyId: "",
    leadId: "",
    assignedTo: "",
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    status: "Pending"
  };
}

export default function TasksPage() {
  const { user } = useAuth();
  const isManagerOrAdmin = ["admin", "sales_manager"].includes(user?.role);

  const [tasks, setTasks] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createDefaultTaskForm);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = statusFilter === "pending_or_overdue"
        ? { filter: "pending_or_overdue" }
        : { status: statusFilter };

      const requests = [
        apiClient.get("/tasks", { params }),
        apiClient.get("/companies", { params: { limit: 100 } }),
        apiClient.get("/leads", { params: { limit: 100 } })
      ];
      if (isManagerOrAdmin) {
        requests.push(apiClient.get("/users"));
      }
      const [tasksRes, compRes, leadsRes, usersRes] = await Promise.all(requests);
      setTasks(tasksRes.data.tasks || []);
      setCompanies(compRes.data.companies || []);
      setLeads(leadsRes.data.leads || []);
      if (usersRes) {
        setUsers((usersRes.data.users || []).filter((u) => ["sales_rep", "sales_manager", "admin"].includes(u.role)));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, isManagerOrAdmin]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  function openCreateModal() {
    setEditingId(null);
    setForm(createDefaultTaskForm());
    setModalOpen(true);
  }

  function openEditModal(t) {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description || "",
      companyId: t.companyId?._id || t.companyId || "",
      leadId: t.leadId?._id || t.leadId || "",
      assignedTo: t.assignedTo?._id || t.assignedTo || "",
      dueDate: t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : "",
      status: t.status || "Pending"
    });
    setModalOpen(true);
  }

  async function handleSaveTask(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        companyId: form.companyId || undefined,
        leadId: form.leadId || undefined,
        assignedTo: form.assignedTo || undefined
      };
      if (editingId) {
        await apiClient.put(`/tasks/${editingId}`, payload);
        setSuccess("Follow-up task updated.");
      } else {
        await apiClient.post("/tasks", payload);
        setSuccess("Follow-up task created.");
      }
      setModalOpen(false);
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      await apiClient.put(`/tasks/${taskId}`, { status });
      setSuccess(`Task marked as ${status}.`);
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await apiClient.delete(`/tasks/${task._id}`);
      setSuccess("Task deleted.");
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Follow-Up Tasks</h1>
          <p>Manage sales follow-ups, due dates, and pending/overdue action items.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} /> Create Task
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      <div className="card">
        <div className="toolbar">
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Tasks</option>
            <option value="pending_or_overdue">Pending &amp; Overdue</option>
            {TASK_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : tasks.length === 0 ? (
          <EmptyState title="No tasks in this view" />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Company / Lead</th>
                  <th>Assigned To</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <strong>{t.title}</strong>
                      {t.description && <div style={{ fontSize: "0.79rem", color: "var(--text-muted)" }}>{t.description}</div>}
                    </td>
                    <td>
                      <div>{t.companyId?.companyName || "—"}</div>
                      {t.leadId?.title && <small style={{ color: "var(--text-muted)" }}>Lead: {t.leadId.title}</small>}
                    </td>
                    <td>{t.assignedTo?.name || "—"}</td>
                    <td>{formatDate(t.dueDate)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ minWidth: "130px" }}
                        value={t.status}
                        onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      >
                        {TASK_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => openEditModal(t)} title="Edit Task">
                          <Edit2 size={13} />
                        </button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(t)} title="Delete Task">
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
      </div>

      <Modal isOpen={modalOpen} title={editingId ? "Edit Follow-Up Task" : "Create Follow-Up Task"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSaveTask}>
          <div className="form-grid">
            <div className="form-field full">
              <label>Task Title *</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Description</label>
              <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Company</label>
              <select className="select" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
                <option value="">Optional company...</option>
                {companies.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label>Linked Lead</label>
              <select className="select" value={form.leadId} onChange={(e) => setForm({ ...form, leadId: e.target.value })}>
                <option value="">Optional lead...</option>
                {leads
                  .filter((l) => !form.companyId || String(l.companyId?._id || l.companyId) === form.companyId)
                  .map((l) => <option key={l._id} value={l._id}>{l.title}</option>)}
              </select>
            </div>
            {isManagerOrAdmin && (
              <div className="form-field">
                <label>Assign To</label>
                <select className="select" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                  <option value="">Self (Default)</option>
                  {users.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
            )}
            <div className="form-field">
              <label>Due Date *</label>
              <input type="date" className="input" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Status</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {TASK_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? "Update Task" : "Create Task"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
