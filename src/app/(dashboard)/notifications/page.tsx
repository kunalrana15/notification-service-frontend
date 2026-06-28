"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/topbar";
import { getNotifications, triggerNotification, getTemplates } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Notification, Template } from "@/types";
import { channelColor, channelLabel, statusColor, statusDot, formatRelative, formatDate } from "@/lib/utils";

export default function NotificationsPage() {
  const { apiKey } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  // Trigger form state
  const [workflow, setWorkflow] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [dataJson, setDataJson] = useState('{\n  "name": "Priya"\n}');
  const [jsonError, setJsonError] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; jobId?: string } | null>(null);

  useEffect(() => {
    Promise.all([getNotifications(), getTemplates()]).then(([n, t]) => {
      setNotifications(n);
      setTemplates(t);
    }).finally(() => setLoading(false));
  }, []);

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    setJsonError("");
    setResult(null);

    let parsedData: Record<string, string> = {};
    try {
      parsedData = JSON.parse(dataJson);
    } catch {
      setJsonError("Invalid JSON — check the data object.");
      return;
    }

    setSending(true);
    try {
      const res = await triggerNotification({ workflow, recipientId, data: parsedData }, apiKey || "");
      setResult({ success: true, message: res.message, jobId: res.jobId });
      const updated = await getNotifications();
      setNotifications(updated);
    } catch (err: any) {
      setResult({ success: false, message: err.message || "Something went wrong." });
    } finally {
      setSending(false);
    }
  };

  const fillFromTemplate = (t: Template) => {
    setWorkflow(t.slug);
    const sample: Record<string, string> = {};
    t.variables.forEach((v) => { sample[v] = `<${v}>`; });
    setDataJson(JSON.stringify(sample, null, 2));
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar
        title="Notifications"
        subtitle="Trigger a notification or review delivery history"
      />

      <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Trigger form */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">Trigger notification</h2>
            <form onSubmit={handleTrigger} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Workflow slug</label>
                <input
                  value={workflow}
                  onChange={(e) => setWorkflow(e.target.value)}
                  placeholder="welcome-email"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2
                             font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Recipient external ID</label>
                <input
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  placeholder="user_dev_01"
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-md px-3 py-2
                             font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Data (JSON)</label>
                <textarea
                  value={dataJson}
                  onChange={(e) => { setDataJson(e.target.value); setJsonError(""); }}
                  rows={5}
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-xs rounded-md px-3 py-2
                             font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-none"
                />
                {jsonError && <p className="text-xs text-red-400 mt-1">{jsonError}</p>}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm rounded-md py-2 font-medium transition-colors"
              >
                {sending ? "Sending..." : "Send notification →"}
              </button>

              {result && (
                <div className={`rounded-md px-3 py-2.5 text-sm ${result.success ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                  {result.message}
                  {result.jobId && <span className="block text-xs mt-0.5 font-mono text-zinc-400">Job ID: {result.jobId}</span>}
                </div>
              )}
            </form>

            {/* Template quick-fill */}
            {templates.length > 0 && (
              <div className="mt-5 pt-4 border-t border-zinc-800">
                <p className="text-xs font-medium text-zinc-500 mb-2">Fill from template</p>
                <div className="flex flex-wrap gap-1.5">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => fillFromTemplate(t)}
                      className="text-xs px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border border-zinc-700 transition font-mono"
                    >
                      {t.slug}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* History table */}
        <div className="lg:col-span-2">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-200">Delivery history</h2>
              <span className="text-xs text-zinc-500">{notifications.length} records</span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-sm text-zinc-500">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-zinc-500">No notifications sent yet</p>
                <p className="text-xs text-zinc-600 mt-1">Trigger one using the form</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-[11px] text-zinc-500 uppercase tracking-wider">
                      <th className="text-left px-5 py-3 font-medium">Recipient</th>
                      <th className="text-left px-3 py-3 font-medium">Workflow</th>
                      <th className="text-left px-3 py-3 font-medium">Channel</th>
                      <th className="text-left px-3 py-3 font-medium">Status</th>
                      <th className="text-left px-3 py-3 font-medium">Sent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {notifications.map((n) => (
                      <tr key={n.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="px-5 py-3">
                          <p className="text-zinc-200 font-medium">{n.recipientName}</p>
                          <p className="text-xs text-zinc-500 font-mono">{n.recipientId}</p>
                        </td>
                        <td className="px-3 py-3">
                          <span className="font-mono text-xs text-zinc-400">{n.workflow}</span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${channelColor(n.channel)}`}>
                            {channelLabel(n.channel)}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot(n.status)}`} />
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${statusColor(n.status)}`}>
                              {n.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-zinc-500">
                          {n.sentAt ? formatRelative(n.sentAt) : n.status === "PENDING" ? "Queued" : "—"}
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
    </div>
  );
}
