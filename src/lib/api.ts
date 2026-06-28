import type {
  Contact,
  Template,
  Notification,
  DashboardStats,
  TriggerPayload,
  TriggerResponse,
  FeedItem,
  ApiKey,
} from "@/types";

// ── Config ──────────────────────────────────────────────────
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// ── Mock flag — flip to false once your backend is ready ────
const USE_MOCK = true;

// ── HTTP helper ─────────────────────────────────────────────
async function request<T>(
  path: string,
  options: RequestInit & { apiKey?: string; idempotencyKey?: string } = {}
): Promise<T> {
  const { apiKey, idempotencyKey, ...rest } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(apiKey ? { "x-api-key": apiKey } : {}),
    ...(idempotencyKey ? { "x-idempotency-key": idempotencyKey } : {}),
  };
  const res = await fetch(`${BASE_URL}${path}`, { headers, ...rest });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "Request failed");
  }
  return res.json();
}

// ────────────────────────────────────────────────────────────
// MOCK DATA
// ────────────────────────────────────────────────────────────
const MOCK_CONTACTS: Contact[] = [
  { id: "c1", externalId: "user_dev_01", name: "Priya Sharma", email: "priya@acme.com", phone: "+91 98765 43210", deviceToken: null, isActive: true, createdAt: "2025-01-10T10:00:00Z" },
  { id: "c2", externalId: "user_dev_02", name: "Rahul Verma", email: "rahul@acme.com", phone: null, deviceToken: "fcm_token_abc", isActive: true, createdAt: "2025-01-11T09:30:00Z" },
  { id: "c3", externalId: "user_dev_03", name: "Ankit Joshi", email: "ankit@acme.com", phone: "+91 87654 32109", deviceToken: null, isActive: false, createdAt: "2025-01-12T14:20:00Z" },
  { id: "c4", externalId: "user_dev_04", name: "Sneha Patel", email: "sneha@startup.io", phone: null, deviceToken: null, isActive: true, createdAt: "2025-01-15T11:00:00Z" },
  { id: "c5", externalId: "user_dev_05", name: "Dev Kumar", email: "dev@startup.io", phone: "+91 76543 21098", deviceToken: "fcm_token_xyz", isActive: true, createdAt: "2025-01-18T08:00:00Z" },
];

const MOCK_TEMPLATES: Template[] = [
  { id: "t1", slug: "welcome-email", name: "Welcome Email", channel: "EMAIL", subject: "Welcome to {{appName}}, {{name}}!", body: "Hi {{name}},\n\nWelcome aboard! Your account has been created successfully.\n\nBest,\nThe Team", variables: ["appName", "name"], createdAt: "2025-01-05T10:00:00Z", updatedAt: "2025-01-05T10:00:00Z" },
  { id: "t2", slug: "otp-sms", name: "OTP via SMS", channel: "SMS", subject: null, body: "Your OTP is {{otp}}. Valid for {{minutes}} minutes. Do not share.", variables: ["otp", "minutes"], createdAt: "2025-01-06T10:00:00Z", updatedAt: "2025-01-06T10:00:00Z" },
  { id: "t3", slug: "order-shipped", name: "Order Shipped", channel: "IN_APP", subject: "Your order is on the way!", body: "Order #{{orderId}} has been shipped via {{carrier}}. Track: {{trackingUrl}}", variables: ["orderId", "carrier", "trackingUrl"], createdAt: "2025-01-07T10:00:00Z", updatedAt: "2025-01-07T10:00:00Z" },
  { id: "t4", slug: "push-alert", name: "Push Alert", channel: "PUSH", subject: "{{title}}", body: "{{message}}", variables: ["title", "message"], createdAt: "2025-01-08T10:00:00Z", updatedAt: "2025-01-08T10:00:00Z" },
  { id: "t5", slug: "webhook-event", name: "Webhook Event", channel: "WEBHOOK", subject: null, body: '{"event":"{{eventType}}","userId":"{{userId}}","timestamp":"{{timestamp}}"}', variables: ["eventType", "userId", "timestamp"], createdAt: "2025-01-09T10:00:00Z", updatedAt: "2025-01-09T10:00:00Z" },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n1", jobId: "42", recipientId: "user_dev_01", recipientName: "Priya Sharma", workflow: "welcome-email", channel: "EMAIL", status: "SENT", subject: "Welcome to Acme, Priya!", body: "Hi Priya, Welcome aboard!", isRead: true, sentAt: "2025-01-20T10:05:00Z", failedAt: null, createdAt: "2025-01-20T10:04:00Z" },
  { id: "n2", jobId: "43", recipientId: "user_dev_02", recipientName: "Rahul Verma", workflow: "otp-sms", channel: "SMS", status: "SENT", subject: null, body: "Your OTP is 849201. Valid for 10 minutes.", isRead: false, sentAt: "2025-01-20T11:10:00Z", failedAt: null, createdAt: "2025-01-20T11:09:00Z" },
  { id: "n3", jobId: "44", recipientId: "user_dev_03", recipientName: "Ankit Joshi", workflow: "order-shipped", channel: "IN_APP", status: "FAILED", subject: "Your order is on the way!", body: "Order #1029 shipped via Delhivery.", isRead: false, sentAt: null, failedAt: "2025-01-20T12:00:00Z", createdAt: "2025-01-20T11:58:00Z" },
  { id: "n4", jobId: "45", recipientId: "user_dev_04", recipientName: "Sneha Patel", workflow: "push-alert", channel: "PUSH", status: "SENT", subject: "Flash sale live!", body: "Grab up to 50% off before midnight.", isRead: true, sentAt: "2025-01-21T08:01:00Z", failedAt: null, createdAt: "2025-01-21T08:00:00Z" },
  { id: "n5", jobId: null, recipientId: "user_dev_05", recipientName: "Dev Kumar", workflow: "welcome-email", channel: "EMAIL", status: "PENDING", subject: "Welcome to Acme, Dev!", body: "Hi Dev, Welcome aboard!", isRead: false, sentAt: null, failedAt: null, createdAt: "2025-01-21T09:00:00Z" },
];

const MOCK_STATS: DashboardStats = {
  totalSent: 1482,
  totalPending: 12,
  totalFailed: 37,
  totalContacts: 248,
  deliveryRate: 97.6,
  channelBreakdown: { EMAIL: 620, SMS: 310, PUSH: 440, WEBHOOK: 80, IN_APP: 32 },
  recentActivity: MOCK_NOTIFICATIONS,
};

const MOCK_API_KEYS: ApiKey[] = [
  { id: "k1", name: "Production", prefix: "ntf_live_3xGh...", createdAt: "2025-01-01T00:00:00Z", lastUsedAt: "2025-01-21T09:00:00Z" },
  { id: "k2", name: "Staging", prefix: "ntf_live_7yQp...", createdAt: "2025-01-10T00:00:00Z", lastUsedAt: "2025-01-19T15:30:00Z" },
];

// ────────────────────────────────────────────────────────────
// API FUNCTIONS
// ────────────────────────────────────────────────────────────

function delay(ms = 400) {
  return new Promise((r) => setTimeout(r, ms));
}

// Dashboard
export async function getDashboardStats(): Promise<DashboardStats> {
  if (USE_MOCK) { await delay(); return MOCK_STATS; }
  return request<DashboardStats>("/v1/dashboard/stats");
}

// Contacts
export async function getContacts(): Promise<Contact[]> {
  if (USE_MOCK) { await delay(); return MOCK_CONTACTS; }
  return request<Contact[]>("/v1/contacts");
}

export async function createContact(data: Omit<Contact, "id" | "createdAt">): Promise<Contact> {
  if (USE_MOCK) {
    await delay();
    const newContact: Contact = { ...data, id: `c${Date.now()}`, createdAt: new Date().toISOString() };
    MOCK_CONTACTS.push(newContact);
    return newContact;
  }
  return request<Contact>("/v1/contacts", { method: "POST", body: JSON.stringify(data) });
}

export async function deleteContact(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(200);
    const idx = MOCK_CONTACTS.findIndex((c) => c.id === id);
    if (idx !== -1) MOCK_CONTACTS.splice(idx, 1);
    return;
  }
  return request<void>(`/v1/contacts/${id}`, { method: "DELETE" });
}

// Templates
export async function getTemplates(): Promise<Template[]> {
  if (USE_MOCK) { await delay(); return MOCK_TEMPLATES; }
  return request<Template[]>("/v1/templates");
}

export async function createTemplate(data: Omit<Template, "id" | "createdAt" | "updatedAt" | "variables">): Promise<Template> {
  if (USE_MOCK) {
    await delay();
    const variables = [...data.body.matchAll(/{{(\w+)}}/g)].map((m) => m[1]);
    const t: Template = { ...data, id: `t${Date.now()}`, variables, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    MOCK_TEMPLATES.push(t);
    return t;
  }
  return request<Template>("/v1/templates", { method: "POST", body: JSON.stringify(data) });
}

export async function deleteTemplate(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(200);
    const idx = MOCK_TEMPLATES.findIndex((t) => t.id === id);
    if (idx !== -1) MOCK_TEMPLATES.splice(idx, 1);
    return;
  }
  return request<void>(`/v1/templates/${id}`, { method: "DELETE" });
}

// Notifications
export async function getNotifications(): Promise<Notification[]> {
  if (USE_MOCK) { await delay(); return MOCK_NOTIFICATIONS; }
  return request<Notification[]>("/v1/notifications");
}

export async function triggerNotification(
  payload: TriggerPayload,
  apiKey: string
): Promise<TriggerResponse> {
  if (USE_MOCK) {
    await delay(800);
    const newN: Notification = {
      id: `n${Date.now()}`,
      jobId: String(Math.floor(Math.random() * 1000)),
      recipientId: payload.recipientId,
      recipientName: payload.recipientId,
      workflow: payload.workflow,
      channel: "EMAIL",
      status: "PENDING",
      subject: null,
      body: JSON.stringify(payload.data),
      isRead: false,
      sentAt: null,
      failedAt: null,
      createdAt: new Date().toISOString(),
    };
    MOCK_NOTIFICATIONS.unshift(newN);
    return { success: true, jobId: newN.jobId!, message: "Notification successfully queued for delivery" };
  }
  const idempotencyKey = crypto.randomUUID();
  return request<TriggerResponse>("/v1/notifications/trigger", {
    method: "POST",
    body: JSON.stringify(payload),
    apiKey,
    idempotencyKey,
  });
}

export async function getFeed(recipientId: string, unreadOnly = false): Promise<FeedItem[]> {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_NOTIFICATIONS
      .filter((n) => n.recipientId === recipientId && (!unreadOnly || !n.isRead))
      .map((n) => ({ id: n.id, body: n.body, subject: n.subject, isRead: n.isRead, createdAt: n.createdAt, workflow: n.workflow, channel: n.channel }));
  }
  return request<FeedItem[]>(`/v1/notifications/feed?recipientId=${recipientId}&unreadOnly=${unreadOnly}`);
}

export async function markAsRead(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(200);
    const n = MOCK_NOTIFICATIONS.find((n) => n.id === id);
    if (n) n.isRead = true;
    return;
  }
  return request<void>(`/v1/notifications/${id}/read`, { method: "PATCH" });
}

export async function markAllAsRead(recipientId: string): Promise<void> {
  if (USE_MOCK) {
    await delay(300);
    MOCK_NOTIFICATIONS.filter((n) => n.recipientId === recipientId).forEach((n) => (n.isRead = true));
    return;
  }
  return request<void>("/v1/notifications/read-all", { method: "POST", body: JSON.stringify({ recipientId }) });
}

// API Keys
export async function getApiKeys(): Promise<ApiKey[]> {
  if (USE_MOCK) { await delay(); return MOCK_API_KEYS; }
  return request<ApiKey[]>("/v1/api-keys");
}
