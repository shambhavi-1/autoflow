import { ArrowRight, FileSpreadsheet, Link2, ChevronDown, ChevronUp, Eye, EyeOff, Shield } from "lucide-react";
import { useEffect, useState } from "react";

import FileDropzone from "./FileDropzone";

const SAMPLE_SENTENCES = [
  "Send a Telegram reminder to customers overdue by more than 7 days every Monday at 9am",
  "Email a weekly PDF sales report to management every Friday at 6pm",
  "Alert my team when any product stock falls below 50 units",
];

export default function AutomationComposer({ initialSentence = SAMPLE_SENTENCES[0], onCreate, isPending, error }) {
  const [sentence, setSentence] = useState(initialSentence);
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState("");
  const [file, setFile] = useState(null);
  const [sourceMode, setSourceMode] = useState("file");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [credsExpanded, setCredsExpanded] = useState(false);
  const [twilioSid, setTwilioSid] = useState("");
  const [twilioToken, setTwilioToken] = useState("");
  const [showTwilioToken, setShowTwilioToken] = useState(false);
  const [pendingText, setPendingText] = useState("Reading your request...");
  const pendingStages = ["Reading your request...", "Matching template...", "Running sandbox...", "Activating schedule..."];

  useEffect(() => {
    let interval;
    if (isPending) {
      let stageIdx = 0;
      setPendingText(pendingStages[0]);
      interval = setInterval(() => {
        stageIdx = (stageIdx + 1) % pendingStages.length;
        setPendingText(pendingStages[stageIdx]);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isPending]);

  useEffect(() => {
    setSentence(initialSentence || SAMPLE_SENTENCES[0]);
  }, [initialSentence]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onCreate({
      sentence,
      file: sourceMode === "file" ? file : null,
      googleSheetsUrl: sourceMode === "sheets" ? googleSheetsUrl : "",
      recipientEmail: recipientEmail.trim(),
      credentials: {
        twilioSid: twilioSid.trim(),
        twilioToken: twilioToken.trim(),
      }
    });
  }

  return (
    <section className="panel composer-panel" style={{ borderRadius: "32px", padding: "32px", background: "var(--color-surface)" }}>
      <div className="section-heading" style={{ marginBottom: "24px" }}>
        <div>
          <span className="eyebrow" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-text-muted)" }}>
            AUTOMATION CREATOR
          </span>
          <h2 className="font-display" style={{ fontSize: "28px", marginTop: "4px" }}>
            Create a scheduled automation
          </h2>
        </div>
      </div>

      <form className="composer-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <label className="field" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <span className="font-body" style={{ fontSize: "14px", fontWeight: 500 }}>Describe your automation in plain English</span>
          <div style={{ position: "relative" }}>
            <textarea
              id="composer-nl-textarea"
              rows={4}
              value={sentence}
              onChange={(event) => setSentence(event.target.value)}
              placeholder="Example: Send a Telegram reminder to customers overdue by more than 7 days every Monday at 9am."
              style={{
                width: "100%",
                borderRadius: "24px",
                padding: "16px",
                border: "1px solid var(--color-border)",
                background: "rgba(255,255,255,0.6)",
                fontSize: "14px",
                fontFamily: "inherit",
                resize: "none",
                outline: "none",
                minHeight: "120px",
              }}
              maxLength={250}
            />
            <span className="char-counter">{sentence.length}/250 characters</span>
          </div>
        </label>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {SAMPLE_SENTENCES.map((sample) => (
            <button
              key={sample}
              className="choice-chip"
              type="button"
              onClick={() => setSentence(sample)}
              style={{
                fontSize: "12px",
                padding: "6px 14px",
                borderRadius: "12px",
                border: "1px solid var(--color-border)",
                background: sentence === sample ? "var(--color-text-primary)" : "transparent",
                color: sentence === sample ? "var(--color-text-inverse)" : "var(--color-text-secondary)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {sample}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "12px", borderBottom: "1px solid var(--color-border)", paddingBottom: "12px" }}>
          <button
            type="button"
            className={`toggle-chip ${sourceMode === "file" ? "active" : ""}`}
            onClick={() => setSourceMode("file")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              background: "none",
              border: "none",
              borderBottom: sourceMode === "file" ? "2px solid var(--color-text-primary)" : "none",
              color: sourceMode === "file" ? "var(--color-text-primary)" : "var(--color-text-muted)",
              paddingBottom: "4px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <FileSpreadsheet size={16} />
            CSV upload
          </button>
          <button
            type="button"
            className={`toggle-chip ${sourceMode === "sheets" ? "active" : ""}`}
            onClick={() => setSourceMode("sheets")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              background: "none",
              border: "none",
              borderBottom: sourceMode === "sheets" ? "2px solid var(--color-text-primary)" : "none",
              color: sourceMode === "sheets" ? "var(--color-text-primary)" : "var(--color-text-muted)",
              paddingBottom: "4px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Link2 size={16} />
            Google Sheets URL
          </button>
        </div>

        {sourceMode === "file" ? (
          <FileDropzone file={file} onFileChange={setFile} />
        ) : (
          <label className="field" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span style={{ fontSize: "13px", fontWeight: 500 }}>Google Sheets URL</span>
            <input
              type="url"
              value={googleSheetsUrl}
              onChange={(event) => setGoogleSheetsUrl(event.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              style={{
                width: "100%",
                borderRadius: "16px",
                padding: "12px 16px",
                border: "1px solid var(--color-border)",
                background: "rgba(255,255,255,0.6)",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </label>
        )}

        <div>
          <div className="credentials-header" onClick={() => setCredsExpanded(!credsExpanded)}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Shield size={16} color="var(--color-text-secondary)" />
              <span>Credentials and delivery settings</span>
            </div>
            {credsExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>

          {credsExpanded && (
            <div className="credentials-grid">
              <label style={{ display: "flex", flexDirection: "column", gap: "6px", gridColumn: "1 / -1" }}>
                <span style={{ fontSize: "12px", fontWeight: 500 }}>Recipient Email</span>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="ops@company.com"
                  style={{
                    borderRadius: "12px",
                    padding: "10px 14px",
                    border: "1px solid var(--color-border)",
                    background: "rgba(255,255,255,0.8)",
                    outline: "none",
                    fontSize: "13px",
                  }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "12px", fontWeight: 500 }}>Twilio Account SID</span>
                <input
                  type="text"
                  value={twilioSid}
                  onChange={(e) => setTwilioSid(e.target.value)}
                  placeholder="ACXXXXXXXXXXXXXXXXXXXX"
                  style={{
                    borderRadius: "12px",
                    padding: "10px 14px",
                    border: "1px solid var(--color-border)",
                    background: "rgba(255,255,255,0.8)",
                    outline: "none",
                    fontSize: "13px",
                  }}
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "12px", fontWeight: 500 }}>Twilio Auth Token</span>
                <div style={{ position: "relative" }}>
                  <input
                    type={showTwilioToken ? "text" : "password"}
                    value={twilioToken}
                    onChange={(e) => setTwilioToken(e.target.value)}
                    placeholder="Auth Token"
                    style={{
                      width: "100%",
                      borderRadius: "12px",
                      padding: "10px 40px 10px 14px",
                      border: "1px solid var(--color-border)",
                      background: "rgba(255,255,255,0.8)",
                      outline: "none",
                      fontSize: "13px",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowTwilioToken(!showTwilioToken)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {showTwilioToken ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <span style={{ gridColumn: "1 / -1", fontSize: "11px", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                Encrypted with AES-256-GCM. Credentials are never stored in plain text.
              </span>
            </div>
          )}
        </div>

        {error ? (
          <div style={{ color: "var(--color-error)", fontSize: "13px", background: "rgba(212,132,106,0.1)", padding: "10px 16px", borderRadius: "12px" }}>
            Error: {error}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <p className="font-body" style={{ fontSize: "12px", color: "var(--color-text-muted)", flex: 1, maxWidth: "340px" }}>
            AutoFlow extracts template parameters, runs a sandbox test against mock data, and only activates the schedule after validation passes.
          </p>

          <button
            type="submit"
            disabled={isPending}
            style={{
              background: "var(--color-text-primary)",
              color: "var(--color-text-inverse)",
              border: "none",
              borderRadius: "9999px",
              padding: "14px 32px",
              fontSize: "15px",
              fontWeight: 500,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              opacity: isPending ? 0.7 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            <span>{isPending ? pendingText : "Create Automation"}</span>
            {!isPending && <ArrowRight size={16} />}
          </button>
        </div>
      </form>
    </section>
  );
}
