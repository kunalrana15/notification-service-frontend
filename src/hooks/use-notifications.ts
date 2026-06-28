"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { FeedItem } from "@/types";

interface UseNotificationsOptions {
  jwt: string | null;
  userId: string | null;
  enabled?: boolean;
}

export function useNotifications({ jwt, userId, enabled = true }: UseNotificationsOptions) {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<ReturnType<typeof import("socket.io-client").io> | null>(null);

  const addToFeed = useCallback((item: FeedItem) => {
    setFeed((prev) => [item, ...prev].slice(0, 50));
    if (!item.isRead) setUnreadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!enabled || !jwt || !userId) return;

    // Dynamically import socket.io-client to avoid SSR issues
    import("socket.io-client").then(({ io }) => {
      const socket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001", {
        auth: { token: jwt },
        transports: ["websocket"],
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });

      socket.on("connect", () => setConnected(true));
      socket.on("disconnect", () => setConnected(false));

      socket.on("notification_received", (notification: FeedItem) => {
        addToFeed(notification);
      });

      socketRef.current = socket;
    });

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [jwt, userId, enabled, addToFeed]);

  const markRead = useCallback((id: string) => {
    setFeed((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(() => {
    setFeed((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
  }, []);

  return { feed, unreadCount, connected, markRead, markAllRead, addToFeed };
}
