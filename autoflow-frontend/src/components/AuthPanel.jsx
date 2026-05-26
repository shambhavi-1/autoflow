import { useState } from "react";

export default function AuthPanel({ onSubmit, mode, onModeChange, isPending, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(email, password);
  }

  return (
    <section className="auth-panel glass-panel fade-up">
      <div className="eyebrow">Launch Console</div>
      <h2>{mode === "login" ? "Welcome back to your automation desk" : "Create your AutoFlow workspace"}</h2>
      <p className="muted">
        Sign in to manage jobs, view proofs, and ship natural-language workflows without touching code.
      </p>

      <div className="segmented-control">
        <button
          className={mode === "login" ? "segment active" : "segment"}
          type="button"
          onClick={() => onModeChange("login")}
        >
          Login
        </button>
        <button
          className={mode === "register" ? "segment active" : "segment"}
          type="button"
          onClick={() => onModeChange("register")}
        >
          Register
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="team@autoflow.app"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimum 8 characters"
            required
            minLength={8}
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="primary-button" type="submit" disabled={isPending}>
          {isPending ? "Working..." : mode === "login" ? "Enter Workspace" : "Create Account"}
        </button>
      </form>
    </section>
  );
}
