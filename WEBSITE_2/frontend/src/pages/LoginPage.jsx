import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorAlert } from "../components/StateBlocks";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillSeedAccount(seedEmail) {
    setEmail(seedEmail);
    setPassword("Password@123");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1rem" }}>
          <div className="brand-icon">
            <Activity size={19} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.3rem" }}>MarketPulse Sign In</h1>
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-muted)" }}>
              AI-Powered B2B Sales &amp; Marketing Intelligence
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onDismiss={() => setError("")} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field" style={{ marginBottom: "0.85rem" }}>
            <label htmlFor="login-email">Work Email</label>
            <input
              id="login-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
            />
          </div>

          <div className="form-field" style={{ marginBottom: "1rem" }}>
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
            {submitting ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", fontSize: "0.85rem" }}>
          <span>
            New user? <Link to="/register">Create account</Link>
          </span>
          <Link to="/demo-site" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
            <Globe size={14} /> Demo ERP Site
          </Link>
        </div>

        <div className="demo-creds-box">
          <strong>Seeded Role Accounts (Real JWT + bcrypt Auth):</strong>
          <div className="demo-creds-grid">
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillSeedAccount("admin@marketpulse.dev")}>
              Admin
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillSeedAccount("salesmanager@marketpulse.dev")}>
              Sales Manager
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillSeedAccount("salesrep@marketpulse.dev")}>
              Sales Rep
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillSeedAccount("marketing@marketpulse.dev")}>
              Marketing Mgr
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
