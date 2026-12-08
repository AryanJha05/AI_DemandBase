import React, { useState } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../utils/formatters";
import { ErrorAlert, SuccessAlert } from "../components/StateBlocks";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    department: user?.department || "",
    phone: user?.phone || ""
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSaveProfile(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await apiClient.put("/auth/profile", profile);
      await refreshUser();
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    try {
      await apiClient.put("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setSuccess("Password changed successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>User Profile</h1>
          <p>{user?.email} · Role: <strong>{ROLE_LABELS[user?.role] || user?.role}</strong></p>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

      <div className="detail-grid">
        <div className="card">
          <div className="card-header"><h2>Profile Details</h2></div>
          <form onSubmit={handleSaveProfile}>
            <div className="form-grid">
              <div className="form-field full">
                <label>Full Name</label>
                <input className="input" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Department</label>
                <input className="input" value={profile.department} onChange={(e) => setProfile({ ...profile, department: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem" }}>Save Profile</button>
          </form>
        </div>

        <div className="card">
          <div className="card-header"><h2>Change Password</h2></div>
          <form onSubmit={handleChangePassword}>
            <div className="form-grid">
              <div className="form-field full">
                <label>Current Password</label>
                <input type="password" className="input" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
              </div>
              <div className="form-field">
                <label>New Password</label>
                <input type="password" className="input" required minLength={6} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Confirm Password</label>
                <input type="password" className="input" required minLength={6} value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem" }}>Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
