import { motion } from "framer-motion";
import { AtSign, Briefcase, Building2, Save, User, ShieldCheck, Zap } from "lucide-react";
import { useState } from "react";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { useAuth } from "../state/AuthContext";
import { useAutomations } from "../hooks/useAutomations";

export default function ProfilePage() {
  const { profile, updateProfile, user, displayName, initials } = useAuth();
  const { data: automations = [] } = useAutomations();
  const { pushToast } = useToast();
  
  const [formData, setFormData] = useState({
    fullName: profile.fullName || "",
    company: profile.company || "",
    useCase: profile.useCase || "",
  });

  function handleSave(e) {
    e.preventDefault();
    updateProfile(formData);
    pushToast({
      title: "Profile updated",
      message: "Your changes have been saved successfully.",
      tone: "success",
    });
  }

  return (
    <PageTransition>
      <section className="page-stack">
        <header className="dashboard-hero">
          <div className="hero-content">
            <span className="eyebrow">Personal Space</span>
            <h1>Account Profile</h1>
            <p>Manage your identity and workspace role within the AutoFlow ecosystem.</p>
          </div>
        </header>

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <motion.div 
              className="panel profile-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="profile-avatar-large">
                {initials}
              </div>
              <div className="profile-info">
                <h2>{displayName}</h2>
                <div className="profile-role-badge">
                  <ShieldCheck size={12} />
                  {user?.role}
                </div>
                <p className="profile-email">{user?.email}</p>
              </div>
              
              <div className="profile-stats-grid">
                <div className="stat-mini">
                  <strong>{automations.length}</strong>
                  <span>Workflows</span>
                </div>
                <div className="stat-mini">
                  <strong>{automations.filter(a => a.status === 'active').length}</strong>
                  <span>Active</span>
                </div>
              </div>
            </motion.div>

            <div className="panel mini-panel" style={{ marginTop: '1.5rem' }}>
              <strong>System Status</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Your account is currently synced with the production cluster. All automations are healthy.
              </p>
            </div>
          </aside>

          <main className="profile-main">
            <motion.form 
              className="panel profile-form" 
              onSubmit={handleSave}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="section-heading" style={{ marginBottom: '2rem' }}>
                <span className="eyebrow">Personal Details</span>
                <h2>Identity Settings</h2>
              </div>

              <div className="form-grid">
                <label className="field">
                  <span><User size={14} /> Full Name</span>
                  <input 
                    type="text" 
                    value={formData.fullName} 
                    onChange={e => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Enter your full name"
                  />
                </label>

                <label className="field">
                  <span><AtSign size={14} /> Registered Email</span>
                  <input type="email" value={user?.email || ""} disabled />
                </label>

                <label className="field">
                  <span><Building2 size={14} /> Organization</span>
                  <input 
                    type="text" 
                    value={formData.company} 
                    onChange={e => setFormData(prev => ({ ...prev, company: e.target.value }))}
                    placeholder="Company name"
                  />
                </label>

                <label className="field">
                  <span><Zap size={14} /> Usage Intent</span>
                  <select 
                    value={formData.useCase} 
                    onChange={e => setFormData(prev => ({ ...prev, useCase: e.target.value }))}
                  >
                    <option value="">Select an option</option>
                    <option value="business">Business Automation</option>
                    <option value="personal">Personal Productivity</option>
                    <option value="enterprise">Enterprise Scalability</option>
                  </select>
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-button">
                  <Save size={18} />
                  Synchronize Profile
                </button>
              </div>
            </motion.form>
          </main>
        </div>
      </section>
    </PageTransition>
  );
}
