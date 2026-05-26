import { motion } from "framer-motion";
import { ArrowRight, AtSign, Lock, ShieldCheck, Sparkles, User } from "lucide-react";
import { useEffect, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Link, useLocation, useNavigate } from "react-router-dom";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { useAuth } from "../state/AuthContext";
import { extractErrorMessage } from "../utils/format";

const workflowStages = [
  {
    label: "Stage 01",
    title: "Describe",
    body: "Write the reminder, alert, or report in plain English so the workflow starts with real business intent.",
    icon: Sparkles,
  },
  {
    label: "Stage 02",
    title: "Validate",
    body: "AutoFlow maps the request to a tested template and runs the logic inside the sandbox before anything goes live.",
    icon: ShieldCheck,
  },
  {
    label: "Stage 03",
    title: "Schedule",
    body: "The approved workflow is persisted, monitored, and surfaced with proof so teams can trust the recurring run.",
    icon: ArrowRight,
  },
];

const modeContent = {
  login: {
    eyebrow: "Operator access",
    headline: "Return to the",
    accent: "operator surface.",
    body:
      "Open your dashboard, inspect proof panels, and keep recurring reminders, stock alerts, and reports moving without losing context.",
    cardLabel: "Protected session",
    cardKicker: "Welcome back",
    cardTitle: "Sign in to your workspace",
    cardBody: "Your automations, credentials, and run history are waiting behind a secure session.",
    submitLabel: "Enter workspace",
    footerLead: "Need an account?",
    footerAction: "Create one here",
    footerHref: "/register",
  },
  register: {
    eyebrow: "New workspace",
    headline: "Build your first",
    accent: "live workflow.",
    body:
      "Create an AutoFlow account to turn one plain-English task into a validated recurring workflow with scheduling, controls, and proof.",
    cardLabel: "Workspace setup",
    cardKicker: "Get started",
    cardTitle: "Create your AutoFlow account",
    cardBody: "Set up your operator access once, then move straight into onboarding and your first automation.",
    submitLabel: "Create account",
    footerLead: "Already have access?",
    footerAction: "Sign in instead",
    footerHref: "/login",
  },
  forgot: {
    eyebrow: "Account recovery",
    headline: "Reset your",
    accent: "password.",
    body: "Enter your email address to receive a secure link to reset your workspace password.",
    cardLabel: "Password Reset",
    cardKicker: "Recovery",
    cardTitle: "Forgot your password?",
    cardBody: "We'll send a recovery link to your inbox.",
    submitLabel: "Send link",
    footerLead: "Remembered it?",
    footerAction: "Back to login",
    footerHref: "/login",
  },
};

const surfaceStats = [
  { value: "3", label: "starter workflows" },
  { value: "10s", label: "sandbox validation" },
  { value: "24/7", label: "recurring execution" },
];

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, forgotPassword } = useAuth();
  const { pushToast } = useToast();
  const mode = location.pathname === "/register" ? "register" : location.pathname === "/forgot-password" ? "forgot" : "login";
  const content = modeContent[mode];
  const prompt = new URLSearchParams(location.search).get("prompt")?.trim() || "";
  const preservedSearch = prompt ? `?prompt=${encodeURIComponent(prompt)}` : "";

  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    const previousTitle = document.title;
    document.body.classList.add("auth-route");
    document.title = mode === "login" ? "AutoFlow | Login" : "AutoFlow | Register";

    return () => {
      document.body.classList.remove("auth-route");
      document.title = previousTitle;
    };
  }, [mode]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsPending(true);

    try {
      if (mode === "login") {
        const user = await login(form.email, form.password);
        pushToast({
          title: "Welcome back",
          message: user?.role === "admin" ? "Admin dashboard is ready." : "Your automation dashboard is ready.",
          tone: "success",
        });
        if (user?.role === "admin") {
          navigate("/admin", { replace: true });
        } else {
          navigate(prompt ? `/home?prompt=${encodeURIComponent(prompt)}` : "/dashboard", { replace: true });
        }
      } else if (mode === "forgot") {
        await forgotPassword(form.email);
        pushToast({
          title: "Link sent",
          message: "Check your email for the password reset link.",
          tone: "success",
        });
        navigate("/login", { replace: true });
      } else {
        await register({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
        });
        pushToast({
          title: "Account created",
          message: "Welcome to AutoFlow. Let's create your first automation.",
          tone: "success",
        });
        navigate("/onboarding", { replace: true });
      }
    } catch (submitError) {
      setError(extractErrorMessage(submitError));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <PageTransition>
      <main className={`auth-page auth-page--${mode}`}>
        <motion.div
          className="auth-atmosphere auth-atmosphere--one"
          animate={{ x: [0, 24, 0], y: [0, -18, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="auth-atmosphere auth-atmosphere--two"
          animate={{ x: [0, -18, 0], y: [0, 20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />

        <section className="auth-showcase">
          <motion.div
            className="auth-showcase-shell"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.1, delayChildren: 0.08 },
              },
            }}
          >
            <motion.div
              className="auth-topbar"
              variants={{
                hidden: { opacity: 0, y: -18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
              }}
            >
              <Link className="auth-home-link" to="/" reloadDocument>
                AutoFlow
              </Link>

            </motion.div>

            <motion.div
              className="auth-copy"
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
              }}
            >
              <span className="auth-eyebrow">{content.eyebrow}</span>
              <h1>
                {content.headline}
                <span>{content.accent}</span>
              </h1>
              <p>{content.body}</p>

              {prompt ? (
                <motion.div
                  className="auth-prompt-banner"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.32, duration: 0.45 }}
                >
                  <Sparkles size={16} />
                  <span>We will keep your saved prompt ready after you sign in: “{prompt}”</span>
                </motion.div>
              ) : null}
            </motion.div>

            <motion.div
              className="auth-chip-row"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.55 } },
              }}
            >
              {surfaceStats.map((stat) => (
                <motion.div
                  key={stat.label}
                  className="auth-chip"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.22 }}
                >
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              className="auth-diagram"
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
              }}
            >
              {workflowStages.map((stage, index) => {
                const Icon = stage.icon;

                return (
                  <motion.article
                    key={stage.title}
                    className="auth-stage-card"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16 + index * 0.12, duration: 0.55 }}
                    whileHover={{ y: -8 }}
                  >
                    <div className="auth-stage-top">
                      <span className="auth-stage-label">{stage.label}</span>
                      <motion.span
                        className="auth-stage-pulse"
                        animate={{ scale: [1, 1.08, 1], opacity: [0.92, 1, 0.92] }}
                        transition={{ duration: 2.8 + index * 0.35, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Icon size={18} />
                      </motion.span>
                    </div>
                    <div className="auth-stage-copy">
                      <h3>{stage.title}</h3>
                      <p>{stage.body}</p>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </motion.div>
        </section>

        <section className="auth-form-container">
          <motion.div
            className="auth-card"
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="auth-card-top">
              <div className="auth-brand-lockup">
                <span className="brand-mark auth-brand-mark">AF</span>
                <div className="auth-brand-copy">
                  <strong>AutoFlow</strong>
                  <span>{content.cardLabel}</span>
                </div>
              </div>

              <div className="auth-switcher">
                <Link className={mode === "login" ? "auth-switch is-active" : "auth-switch"} to={`/login${preservedSearch}`}>
                  Login
                </Link>
                <Link className={mode === "register" ? "auth-switch is-active" : "auth-switch"} to={`/register${preservedSearch}`}>
                  Register
                </Link>
              </div>
            </div>

            <header className="auth-header">
              <p className="auth-kicker">{content.cardKicker}</p>
              <h2>{content.cardTitle}</h2>
              <p>{content.cardBody}</p>
            </header>

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "register" ? (
                <label className="field auth-field">
                  <span>
                    <User size={14} />
                    Full name
                  </span>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                    placeholder="Jane Doe"
                    required
                  />
                </label>
              ) : null}

              <label className="field auth-field">
                <span>
                  <AtSign size={14} />
                  Work email
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="jane@company.com"
                  required
                />
              </label>

              {mode !== "forgot" && (
                <label className="field auth-field">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>
                      <Lock size={14} />
                      Password
                    </span>
                    {mode === "login" && (
                      <Link to="/forgot-password" style={{ fontSize: "0.8rem", color: "var(--accent)" }}>
                        Forgot?
                      </Link>
                    )}
                  </div>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder="Enter your password"
                    required
                  />
                </label>
              )}

              {error ? <p className="inline-error auth-inline-error">{error}</p> : null}

              <button className="primary-button auth-submit" disabled={isPending}>
                <span>{isPending ? "Connecting..." : content.submitLabel}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-separator" style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }}></div>
              <span style={{ padding: '0 1rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>or</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              {mode === "login" && (
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    try {
                      setError("");
                      setIsPending(true);
                      await loginWithGoogle(credentialResponse.credential);
                      pushToast({
                        title: "Authenticated",
                        message: "Successfully signed in with Google.",
                        tone: "success",
                      });
                      navigate(prompt ? `/home?prompt=${encodeURIComponent(prompt)}` : "/dashboard", { replace: true });
                    } catch (err) {
                      setError("Google login failed.");
                    } finally {
                      setIsPending(false);
                    }
                  }}
                  onError={() => {
                    setError("Google Login Failed");
                  }}
                />
              )}
            </div>

            <div className="auth-card-footer">
              <div className="auth-trust-note">
                <ShieldCheck size={16} />
                <span>JWT-protected session and encrypted credentials</span>
              </div>
              <p>
                {content.footerLead}{" "}
                <Link to={`${content.footerHref}${preservedSearch}`}>{content.footerAction}</Link>
              </p>
            </div>
          </motion.div>
        </section>
      </main>
    </PageTransition>
  );
}
