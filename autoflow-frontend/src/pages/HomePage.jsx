import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Zap, ShieldCheck, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import AutomationComposer from "../components/AutomationComposer";
import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { useCreateAutomation } from "../hooks/useAutomations";
import { extractErrorMessage } from "../utils/format";

export default function HomePage() {
  const location = useLocation();
  const createAutomation = useCreateAutomation();
  const { pushToast } = useToast();
  const [createdAutomation, setCreatedAutomation] = useState(null);
  const initialSentence = useMemo(() => {
    const prompt = new URLSearchParams(location.search).get("prompt")?.trim();
    return prompt || undefined;
  }, [location.search]);

  async function handleCreate(payload) {
    const automation = await createAutomation.mutateAsync(payload);
    setCreatedAutomation(automation);
    pushToast({
      title: "Automation created",
      message: "Your workflow passed validation and is ready to inspect.",
      tone: "success",
    });
  }

  return (
    <PageTransition>
      <section className="page-stack">
        <header className="dashboard-hero">
          <div className="hero-content">
            <span className="eyebrow">Automation creator</span>
            <h1>Create an automation from one sentence.</h1>
            <p>
              Add your request, upload a CSV or Sheets link, and provide delivery credentials for Telegram, email, or weekly reports.
            </p>
          </div>
          <div className="hero-sidekicks">
            <div className="mini-panel">
              <ShieldCheck size={16} color="var(--success)" />
              <div>
                <strong>Sandbox Validated</strong>
                <p>Every workflow is tested before a live schedule is created.</p>
              </div>
            </div>
          </div>
        </header>

        <div className="home-layout-grid">
          <motion.div 
            className="composer-section"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <AutomationComposer
              initialSentence={initialSentence}
              onCreate={handleCreate}
              isPending={createAutomation.isPending}
              error={createAutomation.isError ? extractErrorMessage(createAutomation.error) : ""}
            />
          </motion.div>

          <aside className="progress-section">
            <motion.div 
              className="panel timeline-panel"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="section-heading">
                <span className="eyebrow">Creation flow</span>
                <h2>What happens next</h2>
              </div>

              <div className="timeline-v2">
                {[
                  { title: "Intent Extraction", desc: "The LLM converts your sentence into validated template parameters.", icon: Search },
                  { title: "Sandbox Test", desc: "AutoFlow checks the workflow safely against mock data first.", icon: ShieldCheck },
                  { title: "Scheduler Registration", desc: "The automation is stored and activated only after validation passes.", icon: Zap },
                ].map((item, idx) => (
                  <div key={item.title} className={`timeline-node ${createAutomation.isPending || createdAutomation ? "active" : ""}`}>
                    <div className="node-icon">
                      <item.icon size={14} />
                    </div>
                    <div className="node-content">
                      <strong>{item.title}</strong>
                      <p>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {createdAutomation && (
                <motion.div 
                  className="success-hero"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="success-icon-ring">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3>Automation active</h3>
                  <p>{createdAutomation.name} passed validation and is now available in your dashboard.</p>
                  <Link to={`/automation/${createdAutomation.id}`} className="primary-button" style={{ width: '100%', justifyContent: 'center' }}>
                    Inspect workflow
                    <ArrowRight size={18} />
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
