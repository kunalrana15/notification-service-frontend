// ── Tenant & Auth ──────────────────────────────────────────
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string; // e.g. "ntf_live_abc..."
  createdAt: string;
  lastUsedAt: string | null;
}

// ── Contact ────────────────────────────────────────────────
export type ContactChannel = "EMAIL" | "SMS" | "PUSH" | "IN_APP";

export interface Contact {
  id: string;
  externalId: string;
  name: string;
  email: string | null;
  phone: string | null;
  deviceToken: string | null;
  isActive: boolean;
  createdAt: string;
}

// ── Template ────────────────────────────────────────────────
export type NotificationChannel = "EMAIL" | "SMS" | "PUSH" | "WEBHOOK" | "IN_APP";

export interface Template {
  id: string;
  slug: string;
  name: string;
  channel: NotificationChannel;
  subject: string | null;
  body: string;
  variables: string[]; // extracted {{var}} names
  createdAt: string;
  updatedAt: string;
}

// ── Notification ────────────────────────────────────────────
export type NotificationStatus = "PENDING" | "SENT" | "FAILED" | "READ";

export interface Notification {
  id: string;
  jobId: string | null;
  recipientId: string;
  recipientName: string;
  workflow: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  subject: string | null;
  body: string;
  isRead: boolean;
  sentAt: string | null;
  failedAt: string | null;
  createdAt: string;
}

export interface NotificationEvent {
  id: string;
  notificationId: string;
  status: NotificationStatus;
  message: string | null;
  createdAt: string;
}

// ── API Payloads ────────────────────────────────────────────
export interface TriggerPayload {
  workflow: string;
  recipientId: string;
  data: Record<string, string>;
}

export interface TriggerResponse {
  success: boolean;
  jobId: string;
  message: string;
}

// ── Feed ────────────────────────────────────────────────────
export interface FeedItem {
  id: string;
  body: string;
  subject: string | null;
  isRead: boolean;
  createdAt: string;
  workflow: string;
  channel: NotificationChannel;
}

// ── Dashboard Stats ─────────────────────────────────────────
export interface DashboardStats {
  totalSent: number;
  totalPending: number;
  totalFailed: number;
  totalContacts: number;
  deliveryRate: number; // 0-100
  channelBreakdown: Record<NotificationChannel, number>;
  recentActivity: Notification[];
}
