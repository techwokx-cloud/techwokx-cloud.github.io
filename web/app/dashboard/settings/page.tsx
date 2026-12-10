"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  Mail,
  Save,
  Send,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
} from "lucide-react";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import {
  getAdminSettings,
  saveAdminSettings,
  sendTestAdminEmail,
  type AdminSettingsResponse,
} from "@/lib/dashboard-api";

type AiProvider = "groq" | "gemini";

const initialStatus: AdminSettingsResponse = {
  adminNotifyEmail: "",
  emailConfigured: false,
  aiProviders: { primary: "groq", fallback: "gemini" },
  integrations: {
    groqConfigured: false,
    geminiConfigured: false,
    bufferConfigured: false,
    emailConfigured: false,
  },
};

function StatusRow({
  label,
  configured,
}: {
  label: string;
  configured: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <span
        className={`flex items-center gap-1.5 text-xs font-semibold ${
          configured ? "text-emerald-600" : "text-amber-600"
        }`}
      >
        {configured ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
        {configured ? "Configured" : "Not configured"}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<AdminSettingsResponse>(initialStatus);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSettings() {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const data = await getAdminSettings();
      setSettings(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load settings. Check your admin login and connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
  }, []);

  async function handleSave() {
    setError("");
    setNotice("");

    if (!settings.adminNotifyEmail.trim()) {
      setError("Enter an admin notification email address.");
      return;
    }

    if (settings.aiProviders.primary === settings.aiProviders.fallback) {
      setError("Choose different primary and fallback AI providers.");
      return;
    }

    setSaving(true);
    try {
      const updated = await saveAdminSettings({
        adminNotifyEmail: settings.adminNotifyEmail.trim(),
        aiProviders: settings.aiProviders,
      });
      setSettings(updated);
      setNotice("Settings saved successfully on the server.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleTestEmail() {
    setError("");
    setNotice("");
    setTesting(true);

    try {
      const result = await sendTestAdminEmail();
      setNotice(result.message || "Test email sent successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send the test email."
      );
    } finally {
      setTesting(false);
    }
  }

  function updateProvider(
    key: "primary" | "fallback",
    value: AiProvider
  ) {
    setSettings((current) => ({
      ...current,
      aiProviders: {
        ...current.aiProviders,
        [key]: value,
      },
    }));
    setNotice("");
    setError("");
  }

  return (
    <>
      <DashboardTopbar title="Settings" />

      <div className="flex-1 space-y-6 overflow-y-auto p-5 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy">System settings</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage server-backed AI and notification settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadSettings()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700"
          >
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            <RefreshCw size={18} className="mx-auto mb-3 animate-spin" />
            Loading server settings...
          </div>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50">
                  <Sparkles size={18} className="text-violet-600" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-navy">AI model providers</h3>
                  <p className="text-xs text-slate-500">
                    Select the provider order used by AI requests.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="primary-provider"
                    className="mb-1.5 block text-xs font-medium text-slate-500"
                  >
                    Primary provider
                  </label>
                  <select
                    id="primary-provider"
                    value={settings.aiProviders.primary}
                    onChange={(e) =>
                      updateProvider("primary", e.target.value as AiProvider)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-violet-200"
                  >
                    <option value="groq">Groq</option>
                    <option value="gemini">Google Gemini</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="fallback-provider"
                    className="mb-1.5 block text-xs font-medium text-slate-500"
                  >
                    Fallback provider
                  </label>
                  <select
                    id="fallback-provider"
                    value={settings.aiProviders.fallback}
                    onChange={(e) =>
                      updateProvider("fallback", e.target.value as AiProvider)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-violet-200"
                  >
                    <option value="groq">Groq</option>
                    <option value="gemini">Google Gemini</option>
                  </select>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500">
                AI credentials remain on the VPS. This page never displays or
                stores API keys.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50">
                  <Mail size={18} className="text-sky-600" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-navy">
                    Email notifications
                  </h3>
                  <p className="text-xs text-slate-500">
                    Set the address used for administrator notifications.
                  </p>
                </div>
              </div>

              <div className="mt-5 max-w-xl">
                <label
                  htmlFor="admin-notify-email"
                  className="mb-1.5 block text-xs font-medium text-slate-500"
                >
                  Admin notification email
                </label>
                <input
                  id="admin-notify-email"
                  type="email"
                  autoComplete="email"
                  value={settings.adminNotifyEmail}
                  onChange={(e) => {
                    setSettings((current) => ({
                      ...current,
                      adminNotifyEmail: e.target.value,
                    }));
                    setNotice("");
                    setError("");
                  }}
                  placeholder="admin@example.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleTestEmail()}
                  disabled={testing || !settings.emailConfigured}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={14} />
                  {testing ? "Sending..." : "Send test email"}
                </button>
                {!settings.emailConfigured && (
                  <span className="self-center text-xs text-amber-600">
                    Email service is not configured on the server.
                  </span>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Server size={18} className="text-emerald-600" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-navy">
                    Connected services
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configuration status reported by the gateway.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <StatusRow
                  label="Groq AI"
                  configured={settings.integrations.groqConfigured}
                />
                <StatusRow
                  label="Google Gemini"
                  configured={settings.integrations.geminiConfigured}
                />
                <StatusRow
                  label="Buffer"
                  configured={settings.integrations.bufferConfigured}
                />
                <StatusRow
                  label="Resend email"
                  configured={settings.integrations.emailConfigured}
                />
              </div>

              <p className="mt-4 text-xs text-slate-500">
                These indicators confirm server configuration, not a live
                connectivity test. API credentials are managed in the VPS
                environment and are not sent to the browser.
              </p>
            </section>

            <div className="flex flex-wrap items-center gap-3 pb-4">
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={
                  saving ||
                  settings.aiProviders.primary === settings.aiProviders.fallback
                }
                className="btn-gradient flex items-center gap-2 rounded-xl px-6 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={15} />
                {saving ? "Saving..." : "Save settings"}
              </button>
              {settings.aiProviders.primary === settings.aiProviders.fallback && (
                <span className="text-xs text-amber-600">
                  Primary and fallback providers must be different.
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
