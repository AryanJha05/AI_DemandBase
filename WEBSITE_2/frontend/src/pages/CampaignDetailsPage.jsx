import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import apiClient from "../api/client";
import { formatDate } from "../utils/formatters";
import IntentBadge from "../components/IntentBadge";
import { LoadingState, ErrorAlert } from "../components/StateBlocks";

export default function CampaignDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiClient.get(`/campaigns/${id}`);
        setData(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <LoadingState message="Loading campaign performance..." />;
  if (error) return <ErrorAlert message={error} />;

  const { campaign, targetedCompanies, analytics } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/campaigns" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.84rem", marginBottom: "0.35rem" }}>
            <ArrowLeft size={14} /> Back to Campaigns
          </Link>
          <h1>{campaign.campaignName}</h1>
          <p>{campaign.description}</p>
        </div>
        <span className="badge badge-blue">{campaign.status}</span>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card"><span>Targeted Companies</span><strong>{analytics.totalTargetedCompanies}</strong></div>
        <div className="kpi-card"><span>Contacts Targeted</span><strong>{analytics.totalContactsTargeted}</strong></div>
        <div className="kpi-card"><span>Enquiries</span><strong>{analytics.numberOfEnquiries}</strong></div>
        <div className="kpi-card"><span>Converted Leads ({analytics.campaignConversionRate}%)</span><strong>{analytics.numberOfConvertedLeads}</strong></div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Matched Target Companies</h2>
          <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            Window: {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}
          </span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Industry</th>
                <th>Location</th>
                <th>Size</th>
                <th>Intent Score</th>
              </tr>
            </thead>
            <tbody>
              {targetedCompanies.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/companies/${c._id}`}><strong>{c.companyName}</strong></Link></td>
                  <td>{c.industry}</td>
                  <td>{c.location}</td>
                  <td>{c.companySize}</td>
                  <td><IntentBadge score={c.intentScore} classification={c.intentClassification} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
