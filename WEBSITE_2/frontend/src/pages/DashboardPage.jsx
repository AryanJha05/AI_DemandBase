import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from "recharts";
import { Sparkles, RefreshCw } from "lucide-react";
import apiClient from "../api/client";
import { formatCurrency } from "../utils/formatters";
import { LoadingState, ErrorAlert } from "../components/StateBlocks";
import IntentBadge from "../components/IntentBadge";

const PIE_COLORS = ["#2563eb", "#0d9488", "#d97706", "#7c3aed", "#dc2626", "#475569"];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Section 12.2 AI Sales Assistant state
  const [question, setQuestion] = useState("Which companies should I contact today?");
  const [aiResponse, setAiResponse] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/analytics/dashboard");
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleAskAssistant(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setAiLoading(true);
    try {
      const res = await apiClient.post("/ai/assistant", { question });
      setAiResponse(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) return <LoadingState message="Running MongoDB analytics aggregations..." />;
  if (error && !data) return <ErrorAlert message={error} />;

  const { metrics, charts } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Analytics Dashboard</h1>
          <p>Live business insights computed from MongoDB aggregation pipelines.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadDashboard}>
          <RefreshCw size={15} /> Refresh Data
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />

      {/* 8 Required Dashboard Metrics */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Total Companies</span>
          <strong>{metrics.totalCompanies}</strong>
        </div>
        <div className="kpi-card">
          <span>Total Contacts</span>
          <strong>{metrics.totalContacts}</strong>
        </div>
        <div className="kpi-card">
          <span>Total Leads</span>
          <strong>{metrics.totalLeads}</strong>
        </div>
        <div className="kpi-card">
          <span>High Intent Accounts</span>
          <strong style={{ color: "var(--high-fg)" }}>{metrics.highIntentAccounts}</strong>
        </div>
        <div className="kpi-card">
          <span>Active Campaigns</span>
          <strong>{metrics.activeCampaigns}</strong>
        </div>
        <div className="kpi-card">
          <span>Converted Leads</span>
          <strong>{metrics.convertedLeads}</strong>
        </div>
        <div className="kpi-card">
          <span>Conversion Rate</span>
          <strong>{metrics.conversionRate}%</strong>
        </div>
        <div className="kpi-card">
          <span>Revenue Pipeline</span>
          <strong>{formatCurrency(metrics.revenuePipeline)}</strong>
        </div>
      </div>

      {/* 6 Required Charts */}
      <div className="charts-grid" style={{ marginBottom: "1.25rem" }}>
        <div className="card">
          <div className="card-header">
            <h2>1. Leads by Status</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.leadsByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>2. Companies by Industry</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.companiesByIndustry}
                  dataKey="count"
                  nameKey="industry"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  label
                >
                  {charts.companiesByIndustry.map((entry, idx) => (
                    <Cell key={entry.industry} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>3. Monthly Lead Generation</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyLeadGeneration}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="leads" stroke="#0d9488" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>4. Campaign Performance</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.campaignPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="campaignName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="targetedCompanies" name="Targeted" fill="#2563eb" />
                <Bar dataKey="enquiries" name="Enquiries" fill="#d97706" />
                <Bar dataKey="convertedLeads" name="Converted" fill="#047857" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>5. High-Intent Companies</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.highIntentCompanies} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis dataKey="companyName" type="category" width={125} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="intentScore" name="Intent Score" fill="#047857" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>6. Sales Representative Performance</h2>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.salesRepPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="repName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalLeads" name="Total Leads" fill="#2563eb" />
                <Bar dataKey="convertedLeads" name="Converted" fill="#0d9488" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Section 12.2: AI Sales Assistant */}
      <div className="card">
        <div className="card-header">
          <h2 style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <Sparkles size={18} color="var(--primary)" /> AI Sales Assistant (Section 12.2)
          </h2>
        </div>
        <form onSubmit={handleAskAssistant} className="toolbar" style={{ marginBottom: aiResponse ? "1rem" : 0 }}>
          <input
            type="text"
            className="input search-box"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask e.g. Which companies should I contact today?"
          />
          <button type="submit" className="btn btn-primary" disabled={aiLoading}>
            {aiLoading ? "Analyzing..." : "Ask Assistant"}
          </button>
        </form>

        {aiResponse && (
          <div style={{ background: "var(--bg-page)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
            <p style={{ margin: "0 0 0.75rem" }}>
              <strong>Recommendation ({aiResponse.mode}):</strong> {aiResponse.answer}
            </p>
            <div style={{ display: "grid", gap: "0.5rem" }}>
              {aiResponse.recommendations.map((rec) => (
                <div key={rec.companyId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", background: "#fff", padding: "0.6rem 0.85rem", borderRadius: "6px", border: "1px solid var(--border)" }}>
                  <div>
                    <Link to={`/companies/${rec.companyId}`}><strong>{rec.companyName}</strong></Link>{" "}
                    <span style={{ color: "var(--text-muted)", fontSize: "0.83rem" }}>({rec.location})</span>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{rec.reason}</div>
                  </div>
                  <IntentBadge score={rec.intentScore} classification={rec.intentClassification} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
