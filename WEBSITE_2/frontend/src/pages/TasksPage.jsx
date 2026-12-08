import React, { useState, useEffect, useCallback } from "react";
import { Plus, Trash2 } from "lucide-react";
import apiClient from "../api/client";
import { TASK_STATUSES, formatDate } from "../utils/formatters";
import Modal from "../components/Modal";
import { LoadingState, EmptyState, ErrorAlert, SuccessAlert } from "../components/StateBlocks";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    companyId: "",
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    status: "Pending"
  });

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = statusFilter === "pending_or_overdue"
        ? { filter: "pending_or_overdue" }
        : { status: statusFilter };
      const [tasksRes, compRes] = await Promise.all([
        apiClient.get("/tasks", { params }),
        apiClient.get("/companies", { params: { limit: 100 } })
      ]);
      setTasks(tasksRes.data.tasks || []);
      setCompanies(compRes.data.companies || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreateTask(e) {
    e.preventDefault();
    try {
      await apiClient.post("/tasks", {
        ...form,
        companyId: form.companyId || undefined
      });
      setSuccess("Follow-up task created.");
      setModalOpen(false);
      setForm({ title: "", description: "", companyId: "", dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), status: "Pending" });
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
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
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
                  <th>Company</th>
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
                    <td>{t.companyId?.companyName || "—"}</td>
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
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(t)}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Create Follow-Up Task" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreateTask}>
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
              <label>Due Date *</label>
              <input type="date" className="input" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
