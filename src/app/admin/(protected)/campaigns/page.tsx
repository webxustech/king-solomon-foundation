"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { ImageUploaderField } from "@/components/admin/ImageUploaderField";

interface CampaignRow {
  id: string;
  title: string;
  slug: string;
  programId: string | null;
  program?: { id: string; title: string } | null;
  summary: string;
  content: string;
  coverImage: string | null;
  impactLabel: string | null;
  beneficiaries: string | null;
  location: string;
  year: string | null;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  isFeatured: boolean;
  displayOrder: number;
}

interface ProgramOption {
  id: string;
  title: string;
}

const EMPTY_FORM = {
  title: "",
  programId: "",
  summary: "",
  content: "",
  coverImage: "",
  impactLabel: "",
  beneficiaries: "",
  location: "Iyara, Ijumu LGA",
  year: "2026",
  status: "ACTIVE" as "ACTIVE" | "COMPLETED" | "ARCHIVED",
  isFeatured: true,
  displayOrder: 0,
};

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [programs, setPrograms] = useState<ProgramOption[]>([]);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "ARCHIVED">("ALL");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const [cRes, pRes] = await Promise.all([
      fetch("/api/admin/campaigns"),
      fetch("/api/admin/programs"),
    ]);
    if (cRes.ok) {
      const data = await cRes.json();
      setCampaigns(data.campaigns || []);
    }
    if (pRes.ok) {
      const data = await pRes.json();
      setPrograms(data.programs || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered =
    filter === "ALL"
      ? campaigns
      : campaigns.filter((c) => c.status === filter);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setModalOpen(true);
  }

  function openEdit(c: CampaignRow) {
    setEditingId(c.id);
    setForm({
      title: c.title,
      programId: c.programId || "",
      summary: c.summary,
      content: c.content,
      coverImage: c.coverImage || "",
      impactLabel: c.impactLabel || "",
      beneficiaries: c.beneficiaries || "",
      location: c.location,
      year: c.year || "",
      status: c.status,
      isFeatured: c.isFeatured,
      displayOrder: c.displayOrder,
    });
    setFeedback(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const url = editingId
        ? `/api/admin/campaigns/${editingId}`
        : "/api/admin/campaigns";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          programId: form.programId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Unable to save campaign.");
      } else {
        setModalOpen(false);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/campaigns/${id}`, { method: "DELETE" });
    if (res.ok) await loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold text-[#15161C]"
            style={{ fontFamily: "var(--outfit-font)" }}
          >
            Campaigns &amp; Completed Projects
          </h1>
          <p className="text-sm text-slate-500">
            Active items appear in the Campaigns carousel; Completed items power
            the Projects &amp; Impact Gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer"
        >
          <Plus size={16} /> Add Campaign / Project
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "ACTIVE", "COMPLETED", "ARCHIVED"] as const).map((tab) => (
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

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No items match this filter.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Initiative</th>
                <th className="px-5 py-3.5">Impact Highlight</th>
                <th className="px-5 py-3.5">Location / Year</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {c.coverImage && (
                        <img
                          src={c.coverImage}
                          alt={c.title}
                          className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                      )}
                      <div>
                        <div className="font-bold text-[#15161C]">{c.title}</div>
                        <div className="text-xs text-slate-500">
                          {c.program?.title || "General KSF Initiative"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold text-[#004540]">
                    {c.impactLabel || "—"}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    <div>{c.location}</div>
                    <div className="text-slate-400">{c.year}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        c.status === "ACTIVE"
                          ? "bg-lime-100 text-lime-800"
                          : c.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:border-[#004540] cursor-pointer"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id, c.title)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 my-8 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <h2 className="text-xl font-bold text-[#15161C]">
                {editingId ? "Edit Campaign / Project" : "New Campaign / Project"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Linked Program
                  </label>
                  <select
                    value={form.programId}
                    onChange={(e) =>
                      setForm({ ...form, programId: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="">None / General</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as
                          | "ACTIVE"
                          | "COMPLETED"
                          | "ARCHIVED",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Campaigns Carousel)</option>
                    <option value="COMPLETED">COMPLETED (Projects Gallery)</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Year / Cycle
                  </label>
                  <input
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026 / Annual"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Impact Highlight
                  </label>
                  <input
                    value={form.impactLabel}
                    onChange={(e) =>
                      setForm({ ...form, impactLabel: e.target.value })
                    }
                    placeholder="e.g. 500 Free JAMB Forms"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Beneficiaries
                  </label>
                  <input
                    value={form.beneficiaries}
                    onChange={(e) =>
                      setForm({ ...form, beneficiaries: e.target.value })
                    }
                    placeholder="e.g. Ijumu LGA Students"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Location
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ImageUploaderField
                label="Cover Image"
                value={form.coverImage}
                onChange={(url) => setForm({ ...form, coverImage: url })}
                folder="campaigns"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Full Report / Description *
                </label>
                <textarea
                  required
                  rows={6}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                />
                Feature on Homepage
              </label>

              {feedback && (
                <p className="text-xs font-semibold text-red-600">{feedback}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
