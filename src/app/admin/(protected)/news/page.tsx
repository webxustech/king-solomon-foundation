"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { ImageUploaderField } from "@/components/admin/ImageUploaderField";

interface PostRow {
  id: string;
  title: string;
  slug: string;
  postType: "NEWS" | "EVENT";
  category: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  authorName: string;
  eventDate: string | null;
  eventVenue: string | null;
  status: "DRAFT" | "PUBLISHED";
  createdAt: string;
}

const EMPTY_FORM = {
  title: "",
  postType: "NEWS" as "NEWS" | "EVENT",
  category: "Community Outreach",
  excerpt: "",
  content: "",
  coverImage: "",
  authorName: "KSF Media Desk",
  eventDate: "",
  eventVenue: "",
  status: "PUBLISHED" as "DRAFT" | "PUBLISHED",
};

export default function AdminNewsPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [filter, setFilter] = useState<"ALL" | "NEWS" | "EVENT">("ALL");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadPosts() {
    setLoading(true);
    const res = await fetch("/api/admin/news");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPosts();
  }, []);

  const filtered =
    filter === "ALL" ? posts : posts.filter((p) => p.postType === filter);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setModalOpen(true);
  }

  function openEdit(p: PostRow) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      postType: p.postType,
      category: p.category,
      excerpt: p.excerpt,
      content: p.content,
      coverImage: p.coverImage || "",
      authorName: p.authorName,
      eventDate: p.eventDate ? p.eventDate.slice(0, 10) : "",
      eventVenue: p.eventVenue || "",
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
      const url = editingId ? `/api/admin/news/${editingId}` : "/api/admin/news";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          eventDate: form.postType === "EVENT" && form.eventDate ? form.eventDate : null,
          eventVenue: form.postType === "EVENT" ? form.eventVenue : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Unable to save post.");
      } else {
        setModalOpen(false);
        await loadPosts();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) await loadPosts();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold text-[#15161C]"
            style={{ fontFamily: "var(--outfit-font)" }}
          >
            Blogs, News &amp; Events
          </h1>
          <p className="text-sm text-slate-500">
            Publish foundation press releases, impact stories, and upcoming
            Ijumu community events.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004540] text-[#FFE175] text-sm font-bold cursor-pointer"
        >
          <Plus size={16} /> New Post / Event
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["ALL", "NEWS", "EVENT"] as const).map((tab) => (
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
          <div className="p-8 text-center text-sm text-slate-500">No posts found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-bold text-[#15161C]">{p.title}</div>
                    <div className="text-xs text-slate-500">
                      {p.postType === "EVENT" && p.eventDate
                        ? `Event: ${new Date(p.eventDate).toLocaleDateString()} • ${p.eventVenue || ""}`
                        : `By ${p.authorName}`}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        p.postType === "EVENT"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-sky-100 text-sky-800"
                      }`}
                    >
                      {p.postType}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold text-slate-600">
                    {p.category}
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
                {editingId ? "Edit Post / Event" : "Publish News or Event"}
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
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Headline / Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Post Type
                  </label>
                  <select
                    value={form.postType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        postType: e.target.value as "NEWS" | "EVENT",
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="NEWS">NEWS / BLOG ARTICLE</option>
                    <option value="EVENT">COMMUNITY EVENT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Category *
                  </label>
                  <input
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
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

              {form.postType === "EVENT" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-amber-50/70 p-4 rounded-xl border border-amber-200">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={form.eventDate}
                      onChange={(e) =>
                        setForm({ ...form, eventDate: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      Event Venue
                    </label>
                    <input
                      value={form.eventVenue}
                      onChange={(e) =>
                        setForm({ ...form, eventVenue: e.target.value })
                      }
                      placeholder="Iyara Civic Ground, Ijumu LGA"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Author
                </label>
                <input
                  value={form.authorName}
                  onChange={(e) =>
                    setForm({ ...form, authorName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <ImageUploaderField
                label="Featured Image"
                value={form.coverImage}
                onChange={(url) => setForm({ ...form, coverImage: url })}
                folder="news"
              />

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Excerpt *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Full Article / Event Content *
                </label>
                <textarea
                  required
                  rows={7}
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
                  {saving ? "Publishing..." : "Save Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
