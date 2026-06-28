"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/topbar";
import { getDashboardStats } from "@/lib/api";
import type { DashboardStats } from "@/types";
import { channelColor, channelLabel, statusColor, statusDot, formatRelative } from "@/lib/utils";

function StatCard({ label, value, sub, trend }: { label: string; value: string | number; sub?: string; trend?: "up" | "down" | "neutral" }) {
  return (
    <div className="stat-card">
      <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">{label}</p>
      <p className="text-2xl font-semibold text-zinc-100 mt-1">{value}</p>
      {sub && <p className="text-xs text-zinc-500 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-500">
          <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30" strokeDashoffset="10"/>
          </svg>
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <TopBar title="Overview" subtitle="Platform-wide stats and recent activity" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total sent" value={stats?.totalSent.toLocaleString() ?? "—"} sub="All time" />
          <StatCard label="Delivery rate" value={`${stats?.deliveryRate ?? 0}%`} sub="Last 30 days" />
          <StatCard label="Failed" value={stats?.totalFailed ?? "—"} sub="Needs attention" />
          <StatCard label="Contacts" value={stats?.totalContacts ?? "—"} sub="Active recipients" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Channel breakdown */}
          <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-lg p-5">
            <h2 className="text-sm font-medium text-zinc-300 mb-4">Channel breakdown</h2>
            <div className="space-y-3">
              {stats && Object.entries(stats.channelBreakdown).map(([ch, count]) => {
                const pct = Math.round((count / stats.totalSent) * 100);
                return (
                  <div key={ch}>
                    <div className="flex justify-between mb-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${channelColor(ch as any)}`}>
                        {channelLabel(ch as any)}
                      </span>
                      <span className="text-xs text-zinc-400">{count.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500/70 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent activity */}
          <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-5">
            <h2 className="text-sm font-medium text-zinc-300 mb-4">Recent activity</h2>
            <div className="space-y-1">
              {stats?.recentActivity.map((n) => (
                <div key={n.id} className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-zinc-800/50 transition-colors">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(n.status)}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm text-zinc-200 truncate">{n.recipientName}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${channelColor(n.channel)}`}>
                        {channelLabel(n.channel)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 truncate">{n.workflow}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${statusColor(n.status)}`}>
                      {n.status}
                    </span>
                    <p className="text-[10px] text-zinc-600 mt-0.5">{formatRelative(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pending indicator */}
        {stats && stats.totalPending > 0 && (
          <div className="flex items-center gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg px-4 py-3">
            <span className="dot-warn" />
            <p className="text-sm text-yellow-400">
              <span className="font-medium">{stats.totalPending} notifications</span> are queued and processing
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
