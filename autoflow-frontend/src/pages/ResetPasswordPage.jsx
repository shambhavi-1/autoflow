import { motion } from "framer-motion";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { useAuth } from "../state/AuthContext";
import { extractErrorMessage } from "../utils/format";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { resetPassword } = useAuth();
  const { pushToast } = useToast();

  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [form, setForm] = useState({
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    document.title = "AutoFlow | Reset Password";
    if (!token) {
      setError("Invalid or missing reset token.");
    }
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setIsPending(true);

    try {
      await resetPassword(token, form.password);
      pushToast({
        title: "Password updated",
        message: "Your password has been successfully reset. Please log in.",
        tone: "success",
      });
      navigate("/login", { replace: true });
    } catch (submitError) {
      setError(extractErrorMessage(submitError) || "Failed to reset password.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <PageTransition>
      <main className="auth-page auth-page--login">
        <motion.div
          className="auth-atmosphere auth-atmosphere--one"
          animate={{ x: [0, 24, 0], y: [0, -18, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        <section className="auth-form-container" style={{ margin: "0 auto", width: "100%", maxWidth: "480px" }}>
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
                  <span>Account Security</span>
                </div>
              </div>
            </div>

            <header className="auth-header">
              <p className="auth-kicker">Final step</p>
              <h2>Set new password</h2>
              <p>Choose a strong password with at least 8 characters, a number, and a symbol.</p>
            </header>

            <form className="auth-form" onSubmit={handleSubmit}>
              <label className="field auth-field">
                <span>
                  <Lock size={14} />
                  New Password
                </span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Enter new password"
                  required
                  disabled={!token}
                />
              </label>

              <label className="field auth-field">
                <span>
                  <Lock size={14} />
                  Confirm Password
                </span>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                  placeholder="Confirm new password"
                  required
                  disabled={!token}
                />
              </label>

              {error ? <p className="inline-error auth-inline-error">{error}</p> : null}

              <button className="primary-button auth-submit" disabled={isPending || !token}>
                <span>{isPending ? "Updating..." : "Reset password"}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="auth-card-footer">
              <div className="auth-trust-note">
                <ShieldCheck size={16} />
                <span>JWT-protected session and encrypted credentials</span>
              </div>
              <p>
                <Link to="/login">Back to login</Link>
              </p>
            </div>
          </motion.div>
        </section>
      </main>
    </PageTransition>
  );
}
