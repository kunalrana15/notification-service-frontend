"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/topbar";
import { getTemplates, createTemplate, deleteTemplate } from "@/lib/api";
import type { Template, NotificationChannel } from "@/types";
import { channelColor, channelLabel, formatDate } from "@/lib/utils";

const CHANNELS: NotificationChannel[] = ["EMAIL", "SMS", "PUSH", "WEBHOOK", "IN_APP"];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Template | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [form, setForm] = useState({
    slug: "",
    name: "",
    channel: "EMAIL" as NotificationChannel,
    subject: "",
    body: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getTemplates().then((t) => { setTemplates(t); if (t.length) setSelected(t[0]); }).finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createTemplate({
        slug: form.slug,
        name: form.name,
        channel: form.channel,
        subject: form.subject || null,
        body: form.body,
      });
      setTemplates((prev) => [...prev, created]);
      setSelected(created);
      setShowForm(false);
      setForm({ slug: "", name: "", channel: "EMAIL", subject: "", body: "" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deleteTemplate(id);
      setTemplates((prev) => {
        const next = prev.filter((t) => t.id !== id);
        setSelected(next[0] || null);
        return next;
      });
    } finally {
      setDeleting(null);
    }
  };

  // Extract {{vars}} highlighted preview
  const renderPreview = (body: string) => {
    return body.replace(/{{(\w+)}}/g, (_, v) =>
      `<mark style="background:rgba(59,130,246,0.2);color:#93c5fd;border-radius:3px;padding:0 2px">{{${v}}}</mark>`
    );
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar
        title="Templates"
        subtitle="Notification layouts with {{variable}} placeholders"
        actions={
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition font-medium"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
            New template
          </button>
        }
      />

      <div className="flex-1 overflow-hidden flex gap-0">
        {/* Template list */}
        <div className="w-64 shrink-0 border-r border-zinc-800 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800">
            <p className="text-xs text-zinc-500">{templates.length} templates</p>
          </div>
          <div className="flex-1 overflow-y-auto py-2 space-y-0.5 px-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => { setSelected(t); setShowForm(false); }}
                className={`w-full text-left px-3 py-2.5 rounded-md transition-colors ${selected?.id === t.id ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{t.name}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded border shrink-0 ${channelColor(t.channel)}`}>
                    {channelLabel(t.channel)}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 font-mono mt-0.5 truncate">{t.slug}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {showForm ? (
            <div className="max-w-xl">
              <h2 className="text-sm font-semibold text-zinc-200 mb-5">New template</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Template name<span className="text-red-400 ml-0.5">*</span></label>
                    <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Welcome Email" required
                      className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 focus:outline-none focus:border-blue-500"/>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Slug<span className="text-red-400 ml-0.5">*</span></label>
                    <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder="welcome-email" required
                      className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 font-mono focus:outline-none focus:border-blue-500"/>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Channel</label>
                    <select value={form.channel} onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value as NotificationChannel }))}
                      className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 focus:outline-none focus:border-blue-500">
                      {CHANNELS.map((ch) => <option key={ch} value={ch}>{channelLabel(ch)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Subject</label>
                    <input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Welcome, {{name}}!"
                      className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 focus:outline-none focus:border-blue-500"/>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Body<span className="text-red-400 ml-0.5">*</span></label>
                  <textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} rows={8} required placeholder="Use {{variable}} placeholders"
                    className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 font-mono resize-none focus:outline-none focus:border-blue-500"/>
                  <p className="text-[11px] text-zinc-600 mt-1">Variables detected: {[...form.body.matchAll(/{{(\w+)}}/g)].map(m => m[1]).join(", ") || "none"}</p>
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-md px-4 py-2 font-medium transition disabled:opacity-50">
                    {saving ? "Saving..." : "Create template"}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-200 text-sm px-4 py-2 rounded-md hover:bg-zinc-800 transition">Cancel</button>
                </div>
              </form>
            </div>
          ) : selected ? (
            <div className="max-w-xl">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-lg font-semibold text-zinc-100">{selected.name}</h2>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${channelColor(selected.channel)}`}>
                      {channelLabel(selected.channel)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">Updated {formatDate(selected.updatedAt)}</p>
                </div>
                <button
                  onClick={() => handleDelete(selected.id)}
                  disabled={deleting === selected.id}
                  className="text-zinc-600 hover:text-red-400 transition p-2 rounded hover:bg-red-500/10 disabled:opacity-50"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M2 4h12M5 4V2.5A.5.5 0 0 1 5.5 2h5a.5.5 0 0 1 .5.5V4M6 7v5M10 7v5M3 4l.8 9.2A1 1 0 0 0 4.8 14h6.4a1 1 0 0 0 1-.8L13 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
                  <p className="text-xs text-zinc-500 mb-1">Slug</p>
                  <p className="font-mono text-sm text-zinc-200">{selected.slug}</p>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
                  <p className="text-xs text-zinc-500 mb-1">Variables</p>
                  <div className="flex gap-1 flex-wrap">
                    {selected.variables.length === 0
                      ? <span className="text-xs text-zinc-600">None</span>
                      : selected.variables.map((v) => <span key={v} className="code-badge">{"{{" + v + "}}"}</span>)
                    }
                  </div>
                </div>
              </div>

              {/* Subject */}
              {selected.subject && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-zinc-500 mb-1.5">Subject</p>
                  <p className="text-sm text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5"
                     dangerouslySetInnerHTML={{ __html: renderPreview(selected.subject) }} />
                </div>
              )}

              {/* Body */}
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1.5">Body</p>
                <div className="text-sm text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 font-mono whitespace-pre-wrap"
                     dangerouslySetInnerHTML={{ __html: renderPreview(selected.body) }} />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
              Select a template or create one
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
