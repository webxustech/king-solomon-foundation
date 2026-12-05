"use client";

import { useEffect, useState } from "react";
import { Globe, Shield, Server, Save, Send, Trash2 } from "lucide-react";
import { ImageUploaderField } from "@/components/admin/ImageUploaderField";
import type { SiteConfigData } from "@/lib/defaults";

type SettingsTab = "website" | "security" | "smtp";

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("website");

  // Website Info State
  const [site, setSite] = useState<SiteConfigData | null>(null);
  const [savingSite, setSavingSite] = useState(false);
  const [siteMsg, setSiteMsg] = useState<string | null>(null);

  // Security State
  const [secData, setSecData] = useState<{
    adminUser: { name: string; email: string } | null;
    currentSessionId: string;
    sessions: { id: string; ipAddress: string | null; userAgent: string | null; createdAt: string }[];
    auditLogs: { id: string; action: string; details: string | null; ipAddress: string | null; createdAt: string }[];
  }>({ adminUser: null, currentSessionId: "", sessions: [], auditLogs: [] });
  const [secForm, setSecForm] = useState({
    newName: "",
    newEmail: "",
    currentPassword: "",
    newPassword: "",
  });
  const [savingSec, setSavingSec] = useState(false);
  const [secMsg, setSecMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // SMTP State
  const [smtp, setSmtp] = useState({
    enabled: false,
    host: "",
    port: 465,
    secure: true,
    username: "",
    password: "",
    hasPassword: false,
    fromName: "King Solomon Foundation",
    fromEmail: "",
    notifyEmail: "",
  });
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [smtpMsg, setSmtpMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [testingSmtp, setTestingSmtp] = useState(false);

  async function loadAll() {
    const [sRes, secRes, smtpRes] = await Promise.all([
      fetch("/api/admin/settings/site"),
      fetch("/api/admin/settings/security"),
      fetch("/api/admin/settings/smtp"),
    ]);

    if (sRes.ok) {
      const data = await sRes.json();
      setSite(data.site);
    }
    if (secRes.ok) {
      const data = await secRes.json();
      setSecData(data);
      if (data.adminUser) {
        setSecForm((prev) => ({
          ...prev,
          newName: data.adminUser.name,
          newEmail: data.adminUser.email,
        }));
      }
    }
    if (smtpRes.ok) {
      const data = await smtpRes.json();
      setSmtp((prev) => ({ ...prev, ...data.smtp, password: "" }));
      setTestEmail(data.smtp.notifyEmail || data.smtp.fromEmail || "");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveWebsite(e: React.FormEvent) {
    e.preventDefault();
    if (!site) return;
    setSavingSite(true);
    setSiteMsg(null);
    try {
      const res = await fetch("/api/admin/settings/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(site),
      });
      const data = await res.json();
      setSiteMsg(res.ok ? "Website information updated live!" : data.error || "Save failed.");
    } finally {
      setSavingSite(false);
    }
  }

  async function saveSecurity(e: React.FormEvent) {
    e.preventDefault();
    setSavingSec(true);
    setSecMsg(null);
    try {
      const res = await fetch("/api/admin/settings/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(secForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setSecMsg({ type: "err", text: data.error || "Failed to update security." });
      } else {
        setSecMsg({ type: "ok", text: data.message });
        setSecForm((prev) => ({ ...prev, currentPassword: "", newPassword: "" }));
        await loadAll();
      }
    } finally {
      setSavingSec(false);
    }
  }

  async function revokeSession(sessionId: string) {
    await fetch(`/api/admin/settings/security?sessionId=${sessionId}`, {
      method: "DELETE",
    });
    await loadAll();
  }

  async function saveSmtp(e: React.FormEvent) {
    e.preventDefault();
    setSavingSmtp(true);
    setSmtpMsg(null);
    try {
      const res = await fetch("/api/admin/settings/smtp", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(smtp),
      });
      const data = await res.json();
      if (!res.ok) {
        setSmtpMsg({ type: "err", text: data.error || "Could not save SMTP." });
      } else {
        setSmtpMsg({ type: "ok", text: data.message });
        await loadAll();
      }
    } finally {
      setSavingSmtp(false);
    }
  }

  async function runSmtpTest() {
    setTestingSmtp(true);
    setSmtpMsg(null);
    try {
      const res = await fetch("/api/admin/settings/smtp/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetEmail: testEmail }),
      });
      const data = await res.json();
      setSmtpMsg({
        type: res.ok ? "ok" : "err",
        text: res.ok ? data.message : data.error || "SMTP test failed.",
      });
    } finally {
      setTestingSmtp(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[#15161C]"
          style={{ fontFamily: "var(--outfit-font)" }}
        >
          Settings
        </h1>
        <p className="text-sm text-slate-500">
          Manage dynamic website content, administrator security, and your
          custom SMTP email delivery server.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "website" as const, label: "Website Info & Founder", icon: Globe },
          { id: "security" as const, label: "Security & Sessions", icon: Shield },
          { id: "smtp" as const, label: "SMTP Email Server", icon: Server },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              tab === t.id
                ? "bg-[#004540] text-[#FFE175]"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: WEBSITE INFO */}
      {tab === "website" && site && (
        <form onSubmit={saveWebsite} className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#15161C]">
              Foundation Identity &amp; Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Foundation Name
                </label>
                <input
                  value={site.siteName}
                  onChange={(e) => setSite({ ...site, siteName: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Tagline
                </label>
                <input
                  value={site.tagline}
                  onChange={(e) => setSite({ ...site, tagline: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUploaderField
              label="Custom Logo (Optional, leaves bespoke KSF SVG emblem active if blank)"
              value={site.logoPath || ""}
              onChange={(url) => setSite({ ...site, logoPath: url || null })}
              folder="brand"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Official Email
                </label>
                <input
                  value={site.contactEmail}
                  onChange={(e) =>
                    setSite({ ...site, contactEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Official Phone
                </label>
                <input
                  value={site.contactPhone}
                  onChange={(e) =>
                    setSite({ ...site, contactPhone: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Office Address
                </label>
                <input
                  value={site.officeAddress}
                  onChange={(e) =>
                    setSite({ ...site, officeAddress: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Office Hours
                </label>
                <input
                  value={site.officeHours}
                  onChange={(e) =>
                    setSite({ ...site, officeHours: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ["facebookUrl", "Facebook URL"],
                  ["instagramUrl", "Instagram URL"],
                  ["twitterUrl", "X / Twitter URL"],
                  ["youtubeUrl", "YouTube URL"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    {label}
                  </label>
                  <input
                    value={site[field] || ""}
                    onChange={(e) =>
                      setSite({ ...site, [field]: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Founder Profile Editor */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#15161C]">
              Founder Profile (Hon. Olowonawu Solomon)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  value={site.founderProfile.fullName}
                  onChange={(e) =>
                    setSite({
                      ...site,
                      founderProfile: {
                        ...site.founderProfile,
                        fullName: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Public Office Title
                </label>
                <input
                  value={site.founderProfile.publicTitle}
                  onChange={(e) =>
                    setSite({
                      ...site,
                      founderProfile: {
                        ...site.founderProfile,
                        publicTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <ImageUploaderField
              label="Founder Portrait Photograph"
              value={site.founderProfile.portraitImage}
              onChange={(url) =>
                setSite({
                  ...site,
                  founderProfile: {
                    ...site.founderProfile,
                    portraitImage: url,
                  },
                })
              }
              folder="founder"
            />

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Founder&apos;s Quote
              </label>
              <textarea
                rows={2}
                value={site.founderProfile.quote}
                onChange={(e) =>
                  setSite({
                    ...site,
                    founderProfile: {
                      ...site.founderProfile,
                      quote: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Homepage Founder Summary
              </label>
              <textarea
                rows={3}
                value={site.founderProfile.shortBio}
                onChange={(e) =>
                  setSite({
                    ...site,
                    founderProfile: {
                      ...site.founderProfile,
                      shortBio: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Impact Counters (Editable Numbers)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {site.impactStats.map((st, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <input
                      value={st.label}
                      onChange={(e) => {
                        const next = [...site.impactStats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSite({ ...site, impactStats: next });
                      }}
                      className="w-full rounded border border-slate-200 px-2 py-1 text-xs font-semibold bg-white"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...site.impactStats];
                          next[idx] = { ...next[idx], value: Number(e.target.value) };
                          setSite({ ...site, impactStats: next });
                        }}
                        className="w-20 rounded border border-slate-200 px-2 py-1 text-xs bg-white"
                      />
                      <input
                        value={st.suffix}
                        onChange={(e) => {
                          const next = [...site.impactStats];
                          next[idx] = { ...next[idx], suffix: e.target.value };
                          setSite({ ...site, impactStats: next });
                        }}
                        placeholder="+"
                        className="w-16 rounded border border-slate-200 px-2 py-1 text-xs bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {siteMsg && (
            <p className="text-sm font-bold text-[#004540]">{siteMsg}</p>
          )}

          <button
            type="submit"
            disabled={savingSite}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <Save size={16} />
            {savingSite ? "Saving Changes..." : "Save Website Information"}
          </button>
        </form>
      )}

      {/* TAB 2: SECURITY */}
      {tab === "security" && (
        <div className="space-y-6">
          <form
            onSubmit={saveSecurity}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-2xl"
          >
            <h2 className="text-lg font-bold text-[#15161C]">
              Admin Account &amp; Password Security
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Admin Display Name
                </label>
                <input
                  value={secForm.newName}
                  onChange={(e) =>
                    setSecForm({ ...secForm, newName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Admin Login Email
                </label>
                <input
                  type="email"
                  value={secForm.newEmail}
                  onChange={(e) =>
                    setSecForm({ ...secForm, newEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={secForm.currentPassword}
                  onChange={(e) =>
                    setSecForm({ ...secForm, currentPassword: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  New Password * (10+ chars, Aa1)
                </label>
                <input
                  type="password"
                  required
                  value={secForm.newPassword}
                  onChange={(e) =>
                    setSecForm({ ...secForm, newPassword: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {secMsg && (
              <p
                className={`text-xs font-bold ${
                  secMsg.type === "ok" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {secMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={savingSec}
              className="px-5 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {savingSec ? "Updating..." : "Update Security Credentials"}
            </button>
          </form>

          {/* Active Sessions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-[#15161C] mb-4">
              Active Admin Sessions
            </h2>
            <div className="divide-y divide-slate-100 text-sm">
              {secData.sessions.map((s) => (
                <div
                  key={s.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-slate-800">
                      IP: {s.ipAddress || "Unknown"}{" "}
                      {s.id === secData.currentSessionId && (
                        <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Current Device
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 max-w-xl truncate">
                      {s.userAgent || "Browser session"} • Started{" "}
                      {new Date(s.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {s.id !== secData.currentSessionId && (
                    <button
                      type="button"
                      onClick={() => revokeSession(s.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 size={13} /> Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Audit Log */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-[#15161C] mb-4">
              Security Audit Log
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Action</th>
                    <th className="px-4 py-2.5">Details</th>
                    <th className="px-4 py-2.5">IP</th>
                    <th className="px-4 py-2.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {secData.auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5 font-bold text-slate-800">
                        {l.action}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {l.details || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">
                        {l.ipAddress || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-400">
                        {new Date(l.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SMTP EMAIL SERVER */}
      {tab === "smtp" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={saveSmtp}
            className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#15161C]">
                SMTP Email Delivery Server
              </h2>
              <label className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] cursor-pointer">
                <input
                  type="checkbox"
                  checked={smtp.enabled}
                  onChange={(e) =>
                    setSmtp({ ...smtp, enabled: e.target.checked })
                  }
                />
                Enable SMTP Delivery
              </label>
            </div>
            <p className="text-xs text-slate-500">
              Works directly with Namecheap Private Email, cPanel Webmail
              (`mail.yourdomain.org`), or any standard SMTP host. Passwords are
              encrypted in MySQL with AES-256-GCM.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  SMTP Host
                </label>
                <input
                  value={smtp.host}
                  onChange={(e) => setSmtp({ ...smtp, host: e.target.value })}
                  placeholder="mail.kingsolomonfoundation.org"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Port
                </label>
                <input
                  type="number"
                  value={smtp.port}
                  onChange={(e) =>
                    setSmtp({ ...smtp, port: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={smtp.secure}
                onChange={(e) => setSmtp({ ...smtp, secure: e.target.checked })}
              />
              Use SSL/TLS (checked for port 465; unchecked for STARTTLS port 587)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  SMTP Username
                </label>
                <input
                  value={smtp.username}
                  onChange={(e) =>
                    setSmtp({ ...smtp, username: e.target.value })
                  }
                  placeholder="info@kingsolomonfoundation.org"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  SMTP Password {smtp.hasPassword ? "(leave blank to keep existing)" : ""}
                </label>
                <input
                  type="password"
                  value={smtp.password}
                  onChange={(e) =>
                    setSmtp({ ...smtp, password: e.target.value })
                  }
                  placeholder={smtp.hasPassword ? "••••••••••••" : "Enter SMTP password"}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  From Name
                </label>
                <input
                  value={smtp.fromName}
                  onChange={(e) =>
                    setSmtp({ ...smtp, fromName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  From Email
                </label>
                <input
                  type="email"
                  value={smtp.fromEmail}
                  onChange={(e) =>
                    setSmtp({ ...smtp, fromEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Inquiry Alert Recipient
                </label>
                <input
                  type="email"
                  value={smtp.notifyEmail}
                  onChange={(e) =>
                    setSmtp({ ...smtp, notifyEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {smtpMsg && (
              <p
                className={`text-xs font-bold ${
                  smtpMsg.type === "ok" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {smtpMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={savingSmtp}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Save size={15} />
              {savingSmtp ? "Encrypting & Saving..." : "Save SMTP Settings"}
            </button>
          </form>

          {/* Send Test Email Card */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-fit">
            <h3 className="text-base font-bold text-[#15161C]">
              Verify SMTP Delivery
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Save your SMTP configuration first, then send a test message to
              confirm authentication and delivery before going live.
            </p>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Test Recipient Email
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="you@yourdomain.org"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={runSmtpTest}
              disabled={testingSmtp || !testEmail}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFE175] text-[#004540] text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Send size={15} />
              {testingSmtp ? "Sending Test..." : "Send Test Email"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
