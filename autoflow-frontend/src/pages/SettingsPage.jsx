import { useMemo, useState } from "react";

import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import {
  useCreateCredential,
  useCredentials,
  useDeleteCredential,
  useUpdateCredential,
} from "../hooks/useAutomations";
import { useAuth } from "../state/AuthContext";
import { extractErrorMessage, formatDate } from "../utils/format";

const TABS = ["profile", "credentials", "danger"];

export default function SettingsPage() {
  const [tab, setTab] = useState("profile");
  const [credentialForm, setCredentialForm] = useState({ service: "telegram", keyName: "", value: "" });
  const credentialsQuery = useCredentials();
  const createCredential = useCreateCredential();
  const updateCredential = useUpdateCredential();
  const deleteCredential = useDeleteCredential();
  const { clearWorkspacePreferences, profile, updateProfile, user } = useAuth();
  const { pushToast } = useToast();
  const [editingId, setEditingId] = useState("");
  const [editingValue, setEditingValue] = useState("");

  const credentials = useMemo(() => credentialsQuery.data || [], [credentialsQuery.data]);

  async function saveCredential(event) {
    event.preventDefault();
    try {
      await createCredential.mutateAsync({
        service: credentialForm.service,
        key_name: credentialForm.keyName,
        value: credentialForm.value,
      });
      setCredentialForm({ service: credentialForm.service, keyName: "", value: "" });
      pushToast({
        title: "Credential saved",
        message: "The encrypted credential is now available to the backend.",
        tone: "success",
      });
    } catch (error) {
      pushToast({
        title: "Could not save credential",
        message: extractErrorMessage(error),
        tone: "danger",
      });
    }
  }

  return (
    <PageTransition>
      <section className="page-stack">
        <header className="dashboard-hero">
          <div className="hero-content">
            <span className="eyebrow">Settings</span>
            <h1>Profile & control.</h1>
            <p>Manage your account, secure your credentials, and customize your automation workspace.</p>
          </div>
        </header>

        <div className="settings-layout">
          <aside className="tab-sidebar">
            {TABS.map((item) => (
              <button
                key={item}
                type="button"
                className={`tab-button ${tab === item ? "active" : ""}`}
                onClick={() => setTab(item)}
              >
                {item}
              </button>
            ))}
          </aside>

          <section className="panel settings-panel">
            {tab === "profile" ? (
              <div className="settings-section">
                <div className="section-heading compact">
                  <div>
                    <span className="eyebrow">Profile tab</span>
                    <h2>Your workspace profile</h2>
                  </div>
                </div>

                <label className="field">
                  <span>Email</span>
                  <input type="text" value={user?.email || ""} disabled />
                </label>
                <label className="field">
                  <span>Role</span>
                  <input type="text" value={user?.role || ""} disabled />
                </label>
                <label className="field">
                  <span>Company</span>
                  <input
                    type="text"
                    value={profile.company}
                    onChange={(event) => updateProfile({ company: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Main use case</span>
                  <textarea
                    rows={4}
                    value={profile.useCase}
                    onChange={(event) => updateProfile({ useCase: event.target.value })}
                  />
                </label>
              </div>
            ) : null}

            {tab === "credentials" ? (
              <div className="settings-section">
                <div className="section-heading compact">
                  <div>
                    <span className="eyebrow">Credentials tab</span>
                    <h2>Encrypted service secrets</h2>
                  </div>
                </div>

                <form className="credential-form" onSubmit={saveCredential}>
                  <label className="field">
                    <span>Service</span>
                    <select
                      value={credentialForm.service}
                      onChange={(event) => setCredentialForm((current) => ({ ...current, service: event.target.value }))}
                    >
                      <option value="telegram">Telegram</option>
                      <option value="smtp">SMTP</option>
                      <option value="twilio">Twilio</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Key name</span>
                    <input
                      type="text"
                      value={credentialForm.keyName}
                      onChange={(event) => setCredentialForm((current) => ({ ...current, keyName: event.target.value }))}
                      placeholder="bot_token"
                    />
                  </label>
                  <label className="field">
                    <span>Secret value</span>
                    <input
                      type="password"
                      value={credentialForm.value}
                      onChange={(event) => setCredentialForm((current) => ({ ...current, value: event.target.value }))}
                      placeholder="Paste the token or password"
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={createCredential.isPending}>
                    Save credential
                  </button>
                </form>

                <div className="credential-list">
                  {credentials.map((credential) => (
                    <article key={credential.id} className="credential-card">
                      <div>
                        <strong>{credential.service}</strong>
                        <p>{credential.key_name}</p>
                        <small>Created {formatDate(credential.created_at)}</small>
                      </div>
                      <div className="credential-actions">
                        {editingId === credential.id ? (
                          <>
                            <input
                              type="password"
                              value={editingValue}
                              placeholder="New secret value"
                              onChange={(event) => setEditingValue(event.target.value)}
                            />
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={async () => {
                                try {
                                  await updateCredential.mutateAsync({
                                    credentialId: credential.id,
                                    value: editingValue,
                                  });
                                  setEditingId("");
                                  setEditingValue("");
                                  pushToast({
                                    title: "Credential updated",
                                    message: "The backend now has the latest encrypted secret.",
                                    tone: "success",
                                  });
                                } catch (error) {
                                  pushToast({
                                    title: "Update failed",
                                    message: extractErrorMessage(error),
                                    tone: "danger",
                                  });
                                }
                              }}
                            >
                              Save
                            </button>
                          </>
                        ) : (
                          <button className="ghost-button" type="button" onClick={() => setEditingId(credential.id)}>
                            Update
                          </button>
                        )}
                        <button
                          className="ghost-button danger-text"
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteCredential.mutateAsync(credential.id);
                              pushToast({
                                title: "Credential removed",
                                message: "The secret has been deleted from the backend.",
                                tone: "success",
                              });
                            } catch (error) {
                              pushToast({
                                title: "Delete failed",
                                message: extractErrorMessage(error),
                                tone: "danger",
                              });
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {tab === "danger" ? (
              <div className="settings-section">
                <div className="section-heading compact">
                  <div>
                    <span className="eyebrow">Danger zone</span>
                    <h2>Reset local workspace preferences</h2>
                  </div>
                </div>
                <p className="muted-copy">
                  The current backend does not expose account deletion yet, so this section focuses on local profile and onboarding reset.
                </p>
                <button className="danger-button" type="button" onClick={clearWorkspacePreferences}>
                  Clear local onboarding data
                </button>
              </div>
            ) : null}
          </section>
        </div>
      </section>
    </PageTransition>
  );
}
