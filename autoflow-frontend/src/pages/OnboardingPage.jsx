import { ArrowRight, Database, FileSpreadsheet, Sparkles, Wand2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import PageTransition from "../components/PageTransition";
import { useAuth } from "../state/AuthContext";

const STEPS = [
  { title: "Welcome", icon: Sparkles },
  { title: "Connect data", icon: Database },
  { title: "First automation", icon: Wand2 },
  { title: "Ready", icon: FileSpreadsheet },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding, displayName, profile } = useAuth();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({
    company: profile.company,
    useCase: profile.useCase,
    preferredDataSource: profile.preferredDataSource,
    preferredChannel: profile.preferredChannel,
    onboardingAutomation: profile.onboardingAutomation,
  });

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  function handleNext() {
    if (step === STEPS.length - 1) {
      completeOnboarding(draft);
      navigate("/home", { replace: true });
      return;
    }
    setStep((current) => current + 1);
  }

  function handleBack() {
    setStep((current) => Math.max(0, current - 1));
  }

  return (
    <PageTransition>
      <main className="standalone-page">
        <section className="panel onboarding-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">One-time onboarding</span>
              <h1>Shape the workspace around how you already work.</h1>
            </div>
            <div className="progress-shell" aria-label="Onboarding progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="stepper">
            {STEPS.map((item, index) => (
              <motion.div
                key={item.title}
                className={`step-chip ${index === step ? "active" : index < step ? "done" : ""}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <item.icon size={16} />
                <span>{item.title}</span>
              </motion.div>
            ))}
          </div>

          <div style={{ position: "relative", overflow: "hidden" }}>
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.section
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="onboarding-step"
                >
                  <h2>Welcome, {displayName}.</h2>
                  <p>
                    This flow mirrors the PRD: first we capture your workflow style, then we take you straight into the creation workspace.
                  </p>
                  <div className="feature-grid">
                    <div className="mini-panel" style={{ borderRadius: "var(--radius-sm)" }}>
                      <strong>Visible logic</strong>
                      <p>See every automation as Fetch → Check → Act → Log on a visual canvas.</p>
                    </div>
                    <div className="mini-panel" style={{ borderRadius: "var(--radius-sm)" }}>
                      <strong>Proof by default</strong>
                      <p>Every run keeps a live stream and history list so you can trust what happened.</p>
                    </div>
                  </div>
                </motion.section>
              )}

              {step === 1 && (
                <motion.section
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="onboarding-step"
                >
                  <h2>Connect your data style.</h2>
                  <div className="choice-grid">
                    {[
                      { value: "csv", title: "CSV uploads", body: "Best when you export files manually." },
                      { value: "google_sheets", title: "Google Sheets", body: "Best for live collaborative data." },
                    ].map((choice) => (
                      <button
                        key={choice.value}
                        type="button"
                        className={`choice-panel ${draft.preferredDataSource === choice.value ? "active" : ""}`}
                        onClick={() => setDraft((current) => ({ ...current, preferredDataSource: choice.value }))}
                      >
                        <strong>{choice.title}</strong>
                        <p>{choice.body}</p>
                      </button>
                    ))}
                  </div>

                  <label className="field">
                    <span>Company or business name</span>
                    <input
                      type="text"
                      value={draft.company}
                      onChange={(event) => setDraft((current) => ({ ...current, company: event.target.value }))}
                      placeholder="Shamb Textiles"
                    />
                  </label>
                </motion.section>
              )}

              {step === 2 && (
                <motion.section
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="onboarding-step"
                >
                  <h2>Describe your first automation.</h2>
                  <label className="field">
                    <span>Main use case</span>
                    <input
                      type="text"
                      value={draft.useCase}
                      onChange={(event) => setDraft((current) => ({ ...current, useCase: event.target.value }))}
                      placeholder="Overdue payment reminders"
                    />
                  </label>

                  <label className="field">
                    <span>Starter prompt</span>
                    <textarea
                      rows={4}
                      value={draft.onboardingAutomation}
                      onChange={(event) => setDraft((current) => ({ ...current, onboardingAutomation: event.target.value }))}
                      placeholder="Every weekday at 9 AM, message overdue customers from this CSV on Telegram."
                    />
                  </label>
                </motion.section>
              )}

              {step === 3 && (
                <motion.section
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="onboarding-step"
                >
                  <h2>Your workspace is ready.</h2>
                  <p>Create your first automation and watch it appear as a living workflow with proof logs attached.</p>
                  <div className="summary-card">
                    <div>
                      <span>Preferred source</span>
                      <strong>{draft.preferredDataSource === "csv" ? "CSV Uploads" : "Google Sheets"}</strong>
                    </div>
                    <div>
                      <span>Use case</span>
                      <strong>{draft.useCase || "Not set yet"}</strong>
                    </div>
                    <div>
                      <span>Company</span>
                      <strong>{draft.company || "Personal workspace"}</strong>
                    </div>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          <div className="onboarding-actions">
            <button className="ghost-button" type="button" onClick={handleBack} disabled={step === 0}>
              Back
            </button>
            <button className="primary-button" type="button" onClick={handleNext}>
              <span>{step === STEPS.length - 1 ? "Go to workspace" : "Continue"}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
