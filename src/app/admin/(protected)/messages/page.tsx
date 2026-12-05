"use client";

import { useEffect, useState } from "react";
import { Mail, Send, Trash2, CheckCircle2, Archive } from "lucide-react";

interface MessageRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
  repliedAt: string | null;
  replyNotes: string | null;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<MessageRow | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function loadMessages(currentFilter = filter) {
    const query = currentFilter === "ALL" ? "" : `?status=${currentFilter}`;
    const res = await fetch(`/api/admin/messages${query}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  }

  useEffect(() => {
    loadMessages(filter);
  }, [filter]);

  async function selectMessage(msg: MessageRow) {
    setSelected(msg);
    setReplyBody("");
    setReplyFeedback(null);
    if (msg.status === "UNREAD") {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "READ" }),
      });
      if (res.ok) {
        const updated = { ...msg, status: "READ" as const };
        setSelected(updated);
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      }
    }
  }

  async function updateStatus(id: string, status: MessageRow["status"]) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadMessages(filter);
      if (selected?.id === id) setSelected({ ...selected, status });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this message?")) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (selected?.id === id) setSelected(null);
      await loadMessages(filter);
    }
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSendingReply(true);
    setReplyFeedback(null);
    try {
      const res = await fetch(`/api/admin/messages/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyBody }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReplyFeedback({
          type: "err",
          text: data.error || "Failed to send SMTP reply.",
        });
      } else {
        setReplyFeedback({
          type: "ok",
          text: `Reply delivered to ${selected.email} via SMTP.`,
        });
        setReplyBody("");
        setSelected(data.message);
        await loadMessages(filter);
      }
    } finally {
      setSendingReply(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[#15161C]"
          style={{ fontFamily: "var(--outfit-font)" }}
        >
          Messages Inbox
        </h1>
        <p className="text-sm text-slate-500">
          Read public contact inquiries and send direct replies through your
          configured SMTP server.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "UNREAD", "READ", "REPLIED", "ARCHIVED"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === tab
                ? "bg-[#004540] text-[#FFE175]"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 max-h-[70vh] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No messages in this folder.
            </div>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMessage(m)}
                className={`w-full text-left p-4 transition cursor-pointer ${
                  selected?.id === m.id
                    ? "bg-[#F8F7F0] border-l-4 border-[#004540]"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#15161C] truncate">
                    {m.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      m.status === "UNREAD"
                        ? "bg-amber-100 text-amber-800"
                        : m.status === "REPLIED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#004540] truncate mt-1">
                  {m.subject}
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">
                  {m.message}
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5">
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Right Detail & SMTP Reply */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
          {!selected ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Mail size={32} />
              <p className="text-sm">Select an inquiry from the inbox to inspect or reply.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-lg font-bold text-[#15161C]">
                    {selected.subject}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    From <strong className="text-slate-700">{selected.name}</strong> ({selected.email}
                    {selected.phone ? ` • ${selected.phone}` : ""})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(selected.id, "ARCHIVED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <Archive size={13} /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F7F0] p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                {selected.message}
              </div>

              {selected.replyNotes && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900">
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    <CheckCircle2 size={14} /> Previous Reply Sent
                    {selected.repliedAt
                      ? ` (${new Date(selected.repliedAt).toLocaleString()})`
                      : ""}
                  </div>
                  <p className="whitespace-pre-wrap">{selected.replyNotes}</p>
                </div>
              )}

              <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-slate-200">
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Send Email Reply via SMTP to {selected.email}
                </label>
                <textarea
                  required
                  rows={4}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Write your official response from King Solomon Foundation..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#004540] focus:outline-none"
                />
                {replyFeedback && (
                  <p
                    className={`text-xs font-semibold ${
                      replyFeedback.type === "ok"
                        ? "text-emerald-700"
                        : "text-red-600"
                    }`}
                  >
                    {replyFeedback.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  <Send size={15} />
                  {sendingReply ? "Sending..." : "Send SMTP Reply"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
