import { clsx, type ClassValue } from "clsx";
import type { NotificationChannel, NotificationStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function formatRelative(iso: string): string {
  const now = Date.now();
  const diff = now - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatDate(iso);
}

export function channelLabel(channel: NotificationChannel): string {
  const map: Record<NotificationChannel, string> = {
    EMAIL: "Email", SMS: "SMS", PUSH: "Push", WEBHOOK: "Webhook", IN_APP: "In-App",
  };
  return map[channel];
}

export function channelColor(channel: NotificationChannel): string {
  const map: Record<NotificationChannel, string> = {
    EMAIL: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    SMS: "text-purple-400 bg-purple-400/10 border-purple-400/20",
    PUSH: "text-orange-400 bg-orange-400/10 border-orange-400/20",
    WEBHOOK: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
    IN_APP: "text-green-400 bg-green-400/10 border-green-400/20",
  };
  return map[channel];
}

export function statusColor(status: NotificationStatus): string {
  const map: Record<NotificationStatus, string> = {
    SENT: "text-green-400 bg-green-400/10 border-green-400/20",
    PENDING: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    FAILED: "text-red-400 bg-red-400/10 border-red-400/20",
    READ: "text-zinc-400 bg-zinc-400/10 border-zinc-400/20",
  };
  return map[status];
}

export function statusDot(status: NotificationStatus): string {
  const map: Record<NotificationStatus, string> = {
    SENT: "bg-green-400",
    PENDING: "bg-yellow-400",
    FAILED: "bg-red-400",
    READ: "bg-zinc-500",
  };
  return map[status];
}
