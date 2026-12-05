"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { ImageUploaderField } from "@/components/admin/ImageUploaderField";

interface ProgramRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDesc: string;
  content: string;
  iconName: string;
  coverImage: string | null;
  impactMetric: string | null;
  location: string;
  displayOrder: number;
  status: "DRAFT" | "PUBLISHED";
}

const EMPTY_FORM = {
  title: "",
  category: "Education",
  shortDesc: "",
  content: "",
  iconName: "GraduationCap",
  coverImage: "",
  impactMetric: "",
  location: "Iyara & Ijumu LGA, Kogi State",
  displayOrder: 0,
  status: "PUBLISHED" as "DRAFT" | "PUBLISHED",
};

const ICON_OPTIONS = [
  "GraduationCap",
  "HandHeart",
  "Briefcase",
  "HeartPulse",
  "BookOpen",
  "Users",
  "Award",
  "Building2",
  "ShieldCheck",
];

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadPrograms() {
    setLoading(true);
    const res = await fetch("/api/admin/programs");
    if (res.ok) {
      const data = await res.json();
      setPrograms(data.programs || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPrograms();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setModalOpen(true);
  }

  function openEdit(p: ProgramRow) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      shortDesc: p.shortDesc,
      content: p.content,
      iconName: p.iconName,
      coverImage: p.coverImage || "",
      impactMetric: p.impactMetric || "",
      location: p.location,
      displayOrder: p.displayOrder,
      status: p.status,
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
        ? `/api/admin/programs/${editingId}`
        : "/api/admin/programs";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not save program.");
      } else {
        setModalOpen(false);
        await loadPrograms();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete program "${title}"?`)) return;
    const res = await fetch(`/api/admin/programs/${id}`, { method: "DELETE" });
    if (res.ok) await loadPrograms();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold text-[#15161C]"
            style={{ fontFamily: "var(--outfit-font)" }}
          >
            Core Programs
          </h1>
          <p className="text-sm text-slate-500">
            Manage King Solomon Foundation&apos;s flagship humanitarian pillars.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer hover:opacity-90"
        >
          <Plus size={16} /> Add Program
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading programs...</div>
        ) : programs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No programs created yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Program</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Impact Highlight</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {programs.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {p.coverImage && (
                        <img
                          src={p.coverImage}
                          alt={p.title}
                          className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                      )}
                      <div>
                        <div className="font-bold text-[#15161C]">{p.title}</div>
                        <div className="text-xs text-slate-500">{p.location}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold text-[#004540]">
                    {p.category}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    {p.impactMetric || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:border-[#004540] cursor-pointer"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.title)}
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
                {editingId ? "Edit Program" : "New Foundation Program"}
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
                    Program Title *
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
                    Category *
                  </label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Icon
                  </label>
                  <select
                    value={form.iconName}
                    onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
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
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "DRAFT" | "PUBLISHED",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Impact Highlight Badge
                  </label>
                  <input
                    value={form.impactMetric}
                    onChange={(e) =>
                      setForm({ ...form, impactMetric: e.target.value })
                    }
                    placeholder="e.g. 500+ JAMB Forms Annually"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Coverage Location
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ImageUploaderField
                label="Cover Image"
                value={form.coverImage}
                onChange={(url) => setForm({ ...form, coverImage: url })}
                folder="programs"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Short Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Full Program Details * (supports ### headings &amp; - bullets)
                </label>
                <textarea
                  required
                  rows={6}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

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
                  {saving ? "Saving..." : "Save Program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
