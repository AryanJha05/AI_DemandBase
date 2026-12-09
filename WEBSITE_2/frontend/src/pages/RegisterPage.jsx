import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorAlert } from "../components/StateBlocks";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1rem" }}>
          <div className="brand-icon">
            <Activity size={19} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.3rem" }}>Create MarketPulse Account</h1>
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Register to access your B2B intelligence workspace
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onDismiss={() => setError("")} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field" style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-field" style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="reg-email">Work Email</label>
            <input
              id="reg-email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-field" style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="reg-dept">Department (Optional)</label>
            <input
              id="reg-dept"
              type="text"
              className="input"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              placeholder="e.g., Jewellery ERP Sales"
            />
          </div>

          <p style={{ margin: "0 0 0.75rem", fontSize: "0.8rem", color: "var(--text-muted)" }}>
            Self-registered accounts are created as <strong>Sales Representative</strong>. Admins can assign elevated roles in User Management.
          </p>

          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label htmlFor="reg-password">Password (min 6 characters)</label>
            <input
              id="reg-password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p style={{ margin: "1rem 0 0", fontSize: "0.85rem", textAlign: "center" }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
