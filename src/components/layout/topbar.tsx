"use client";

import { useState } from "react";
import { useNotifications } from "@/hooks/use-notifications";
import { formatRelative } from "@/lib/utils";

interface TopBarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function TopBar({ title, subtitle, actions }: TopBarProps) {
  const [feedOpen, setFeedOpen] = useState(false);
  const { feed, unreadCount, connected, markRead, markAllRead } = useNotifications({
    jwt: null, // Replace with real JWT from auth state
    userId: null,
    enabled: false, // Disabled until real WS is ready
  });

  return (
    <header className="h-14 shrink-0 border-b border-zinc-800/80 px-6 flex items-center gap-4 bg-zinc-950/80 backdrop-blur-sm relative z-10">
      <div className="flex-1 min-w-0">
        <h1 className="text-sm font-semibold text-zinc-100 truncate">{title}</h1>
        {subtitle && <p className="text-xs text-zinc-500 truncate">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        {actions}

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800">
          <span className={connected ? "dot-live" : "w-2 h-2 rounded-full bg-zinc-600"} />
          <span className="text-xs text-zinc-500">{connected ? "Live" : "Offline"}</span>
        </div>

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setFeedOpen((v) => !v)}
            className="relative w-8 h-8 flex items-center justify-center rounded-md text-zinc-400
                       hover:text-zinc-100 hover:bg-zinc-800 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1.5A4.5 4.5 0 0 0 3.5 6v2.5L2 10h12l-1.5-1.5V6A4.5 4.5 0 0 0 8 1.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
              <path d="M6.5 13a1.5 1.5 0 0 0 3 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Feed dropdown */}
          {feedOpen && (
            <div className="absolute right-0 top-10 w-80 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden z-50 animate-slide-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
                <span className="text-sm font-medium text-zinc-200">In-app feed</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-blue-400 hover:text-blue-300">
                    Mark all read
                  </button>
                )}
              </div>
              {feed.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-zinc-500">No notifications yet</p>
                  <p className="text-xs text-zinc-600 mt-1">Real-time events appear here</p>
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto">
                  {feed.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => markRead(item.id)}
                      className="w-full text-left px-4 py-3 border-b border-zinc-800/60 hover:bg-zinc-800/40 transition-colors"
                    >
                      <div className="flex items-start gap-2">
                        {!item.isRead && <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />}
                        <div className={item.isRead ? "pl-3.5" : ""}>
                          <p className="text-xs font-medium text-zinc-200 line-clamp-1">
                            {item.subject || item.workflow}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">{item.body}</p>
                          <p className="text-[10px] text-zinc-600 mt-1">{formatRelative(item.createdAt)}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Close feed on outside click */}
        {feedOpen && (
          <div className="fixed inset-0 z-40" onClick={() => setFeedOpen(false)} />
        )}
      </div>
    </header>
  );
}
