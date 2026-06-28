"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/topbar";
import { getApiKeys } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ApiKey } from "@/types";
import { formatDate, formatRelative } from "@/lib/utils";

const CHANNEL_PROVIDERS = [
  { channel: "EMAIL", label: "Email", provider: "SendGrid", icon: "✉", color: "text-blue-400", configured: true },
  { channel: "SMS", label: "SMS", provider: "Twilio", icon: "💬", color: "text-purple-400", configured: true },
  { channel: "PUSH", label: "Push", provider: "Firebase FCM", icon: "📱", color: "text-orange-400", configured: false },
  { channel: "WEBHOOK", label: "Webhook", provider: "Custom URL", icon: "🔗", color: "text-cyan-400", configured: true },
  { channel: "IN_APP", label: "In-App", provider: "Built-in (Socket.IO)", icon: "🔔", color: "text-green-400", configured: true },
];

export default function SettingsPage() {
  const { apiKey: currentKey } = useAuth();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    getApiKeys().then(setApiKeys).finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar title="Settings" subtitle="API keys, channel credentials, and workspace config" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-3xl">
        {/* API Keys section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-200">API Keys</h2>
            <button className="text-xs px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 rounded-md transition">
              Generate new key
            </button>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="text-yellow-400">
                <path d="M10 2a4 4 0 0 1 0 8 4 4 0 0 1-3.86-3H2L1 9H3v2h2V9h.14A4 4 0 0 1 10 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
              </svg>
              <p className="text-xs text-zinc-500">SHA-256 digests only — raw keys are never stored</p>
            </div>
            {loading ? (
              <div className="py-8 text-center text-sm text-zinc-500">Loading...</div>
            ) : (
              <div className="divide-y divide-zinc-800/60">
                {apiKeys.map((key) => (
                  <div key={key.id} className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-zinc-200">{key.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-400/10 border border-green-400/20 text-green-400">Active</span>
                      </div>
                      <p className="font-mono text-xs text-zinc-500">{key.prefix}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-zinc-500">Created {formatDate(key.createdAt)}</p>
                      {key.lastUsedAt && <p className="text-[11px] text-zinc-600">Last used {formatRelative(key.lastUsedAt)}</p>}
                    </div>
                    <button
                      onClick={() => copyToClipboard(key.prefix, key.id)}
                      className="p-1.5 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition"
                    >
                      {copied === key.id ? (
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-green-400"><path d="M2 8l4 4 8-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" strokeWidth="1.4"/></svg>
                      )}
                    </button>
                    <button className="p-1.5 rounded hover:bg-red-500/10 text-zinc-600 hover:text-red-400 transition">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M2 4h12M5 4V2.5A.5.5 0 0 1 5.5 2h5a.5.5 0 0 1 .5.5V4M6 7v5M10 7v5M3 4l.8 9.2A1 1 0 0 0 4.8 14h6.4a1 1 0 0 0 1-.8L13 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Channel providers */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-200 mb-3">Channel providers</h2>
          <div className="space-y-2">
            {CHANNEL_PROVIDERS.map(({ channel, label, provider, icon, color, configured }) => (
              <div key={channel} className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 flex items-center gap-4">
                <span className="text-xl shrink-0">{icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-200">{label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${configured ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-zinc-500 bg-zinc-800 border-zinc-700"}`}>
                      {configured ? "Configured" : "Not set up"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">{provider}</p>
                </div>
                <button className="text-xs px-3 py-1.5 border border-zinc-700 hover:border-zinc-600 text-zinc-400 hover:text-zinc-200 rounded-md transition">
                  {configured ? "Edit credentials" : "Configure"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Rate limiting */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-200 mb-3">Rate limiting</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-300">Sliding window algorithm</p>
                <p className="text-xs text-zinc-500 mt-0.5">Backed by Redis Sorted Sets — enforced across all instances</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-zinc-800 rounded-lg p-3">
                <p className="text-xs text-zinc-500 mb-1">Window duration</p>
                <p className="text-sm font-mono text-zinc-200">60,000 ms</p>
                <p className="text-[11px] text-zinc-600">1 minute</p>
              </div>
              <div className="bg-zinc-800 rounded-lg p-3">
                <p className="text-xs text-zinc-500 mb-1">Max requests</p>
                <p className="text-sm font-mono text-zinc-200">100 / window</p>
                <p className="text-[11px] text-zinc-600">Per tenant</p>
              </div>
            </div>
            <p className="text-xs text-zinc-600">Configure in <span className="code-badge">notification.constants.ts</span></p>
          </div>
        </div>

        {/* WebSocket / JWT */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-200 mb-3">Real-time WebSocket</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
            <p className="text-xs text-zinc-500">
              The in-app feed connects via Socket.IO using a short-lived JWT signed by your backend. The raw API key is never exposed to the browser.
            </p>
            <div className="bg-zinc-800 rounded-lg p-3 font-mono text-xs text-zinc-400 whitespace-pre">{`{
  "tenantId": "your-tenant-id",
  "userId": "user_dev_99"
}`}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">JWT_SECRET:</span>
              <span className="code-badge">Set in .env</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
