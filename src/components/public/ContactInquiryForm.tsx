"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { PrimaryButton } from "./PrimaryButton";

export function ContactInquiryForm({ compact = false }: { compact?: boolean }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || "Unable to send your message. Please check your details.",
        });
      } else {
        setStatus({
          type: "success",
          text:
            data.message ||
            "Thank you for reaching out to the King Solomon Foundation. Our team in Iyara will respond shortly.",
        });
        setForm({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
          website: "",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error while submitting your inquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-[#004540]/15 bg-white px-4 py-3.5 text-[15px] text-[#15161C] placeholder:text-[#868681] focus:border-[#004540] focus:outline-none focus:ring-2 focus:ring-[#85BF18]/30 transition";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#15161C] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Adebayo Samuel"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#15161C] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputStyle}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-[#15161C] mb-1.5">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="+234 803 000 0000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#15161C] mb-1.5">
            Subject *
          </label>
          <input
            type="text"
            required
            placeholder="Education, Outreach, Partnership..."
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className={inputStyle}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#15161C] mb-1.5">
          Your Message *
        </label>
        <textarea
          required
          rows={compact ? 4 : 5}
          placeholder="Write your inquiry or message for the King Solomon Foundation..."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className={inputStyle}
        />
      </div>

      {status && (
        <div
          className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
            status.type === "success"
              ? "bg-[#85BF18]/15 text-[#004540] border border-[#85BF18]/40"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#004540]" />
          ) : (
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <div className="pt-2">
        <PrimaryButton type="submit" variant="dark" disabled={submitting}>
          {submitting ? "Sending Inquiry..." : "Send Message"}
        </PrimaryButton>
      </div>
    </form>
  );
}
