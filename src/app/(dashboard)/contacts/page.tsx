"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/topbar";
import { getContacts, createContact, deleteContact } from "@/lib/api";
import type { Contact } from "@/types";
import { formatDate } from "@/lib/utils";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Form state
  const [form, setForm] = useState({ externalId: "", name: "", email: "", phone: "", deviceToken: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getContacts().then(setContacts).finally(() => setLoading(false));
  }, []);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.externalId.toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createContact({
        externalId: form.externalId,
        name: form.name,
        email: form.email || null,
        phone: form.phone || null,
        deviceToken: form.deviceToken || null,
        isActive: true,
      });
      setContacts((prev) => [created, ...prev]);
      setForm({ externalId: "", name: "", email: "", phone: "", deviceToken: "" });
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar
        title="Contacts"
        subtitle="Manage recipient profiles"
        actions={
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition font-medium"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Add contact
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Create form */}
        {showForm && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 animate-slide-in">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">New contact</h2>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3">
              {[
                { key: "externalId", label: "External ID", placeholder: "user_123", required: true, mono: true },
                { key: "name", label: "Display name", placeholder: "Priya Sharma", required: true, mono: false },
                { key: "email", label: "Email", placeholder: "priya@example.com", required: false, mono: false },
                { key: "phone", label: "Phone", placeholder: "+91 98765 43210", required: false, mono: false },
              ].map(({ key, label, placeholder, required, mono }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
                  <input
                    value={(form as any)[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    required={required}
                    className={`w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2 focus:outline-none focus:border-blue-500 ${mono ? "font-mono" : ""}`}
                  />
                </div>
              ))}
              <div className="col-span-2 flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-md px-4 py-2 font-medium transition disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Create contact"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-zinc-400 hover:text-zinc-200 text-sm px-4 py-2 rounded-md hover:bg-zinc-800 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.4"/>
            <path d="M10 10l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-100 text-sm rounded-lg pl-9 pr-3 py-2.5
                       focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          />
        </div>

        {/* Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs text-zinc-500">{filtered.length} contacts</span>
          </div>
          {loading ? (
            <div className="py-12 text-center text-sm text-zinc-500">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-zinc-500">{search ? "No contacts match your search" : "No contacts yet"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-[11px] text-zinc-500 uppercase tracking-wider">
                    <th className="text-left px-5 py-3 font-medium">Contact</th>
                    <th className="text-left px-3 py-3 font-medium">External ID</th>
                    <th className="text-left px-3 py-3 font-medium">Channels</th>
                    <th className="text-left px-3 py-3 font-medium">Status</th>
                    <th className="text-left px-3 py-3 font-medium">Added</th>
                    <th className="px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-600/30 flex items-center justify-center text-xs font-medium text-blue-400 shrink-0">
                            {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <span className="text-zinc-200 font-medium">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="code-badge">{c.externalId}</span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {c.email && <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-400/10 border border-blue-400/20 text-blue-400">Email</span>}
                          {c.phone && <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-400/10 border border-purple-400/20 text-purple-400">SMS</span>}
                          {c.deviceToken && <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-400/10 border border-orange-400/20 text-orange-400">Push</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${c.isActive ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-zinc-500 bg-zinc-800 border-zinc-700"}`}>
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-zinc-500">{formatDate(c.createdAt)}</td>
                      <td className="px-3 py-3">
                        <button
                          onClick={() => handleDelete(c.id)}
                          disabled={deleting === c.id}
                          className="text-zinc-600 hover:text-red-400 transition-colors p-1 rounded hover:bg-red-500/10 disabled:opacity-50"
                        >
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path d="M2 4h12M5 4V2.5A.5.5 0 0 1 5.5 2h5a.5.5 0 0 1 .5.5V4M6 7v5M10 7v5M3 4l.8 9.2A1 1 0 0 0 4.8 14h6.4a1 1 0 0 0 1-.8L13 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
