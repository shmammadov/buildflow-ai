import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";
import type { PipelineStage, TaskPriority, LeadSource, ProjectType, UserRole } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string, fmt = "MMM d, yyyy"): string {
  return format(new Date(date), fmt);
}

export function formatRelativeDate(date: Date | string): string {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  if (isYesterday(d)) return "Yesterday";
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return n.toString();
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

// ─── Pipeline Stage Metadata ──────────────────────────────────────────────

export const PIPELINE_STAGES: Record<PipelineStage, {
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  description: string;
  order: number;
}> = {
  new_lead: {
    label: "New Lead",
    shortLabel: "New",
    color: "#64748b",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-300",
    textColor: "text-slate-700",
    description: "Fresh inquiries needing first contact",
    order: 0,
  },
  initial_contact: {
    label: "Initial Contact",
    shortLabel: "Contact",
    color: "#2563eb",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textColor: "text-blue-700",
    description: "First contact made, qualifying the lead",
    order: 1,
  },
  measure_scheduled: {
    label: "Measure Scheduled",
    shortLabel: "Measure",
    color: "#7c3aed",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    textColor: "text-violet-700",
    description: "In-home measurement appointment booked",
    order: 2,
  },
  measure_complete: {
    label: "Measure Complete",
    shortLabel: "Measured",
    color: "#9333ea",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    textColor: "text-purple-700",
    description: "Measurements taken, design underway",
    order: 3,
  },
  design_review: {
    label: "Design Review",
    shortLabel: "Design",
    color: "#c026d3",
    bgColor: "bg-fuchsia-50",
    borderColor: "border-fuchsia-200",
    textColor: "text-fuchsia-700",
    description: "Design presented and being reviewed",
    order: 4,
  },
  quote_sent: {
    label: "Quote Sent",
    shortLabel: "Quoted",
    color: "#d97706",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    textColor: "text-amber-700",
    description: "Proposal sent, awaiting decision",
    order: 5,
  },
  deposit_paid: {
    label: "Deposit Paid",
    shortLabel: "Deposit",
    color: "#059669",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textColor: "text-emerald-700",
    description: "Contract signed and deposit received",
    order: 6,
  },
  materials_ordered: {
    label: "Materials Ordered",
    shortLabel: "Ordered",
    color: "#16a34a",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    textColor: "text-green-700",
    description: "Materials and cabinets ordered from supplier",
    order: 7,
  },
  delivery_scheduled: {
    label: "Delivery Scheduled",
    shortLabel: "Delivery",
    color: "#0891b2",
    bgColor: "bg-cyan-50",
    borderColor: "border-cyan-200",
    textColor: "text-cyan-700",
    description: "Delivery date confirmed with customer",
    order: 8,
  },
  install_scheduled: {
    label: "Install Scheduled",
    shortLabel: "Install",
    color: "#ea580c",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    textColor: "text-orange-700",
    description: "Installation team assigned and scheduled",
    order: 9,
  },
  install_complete: {
    label: "Install Complete",
    shortLabel: "Installed",
    color: "#dc2626",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textColor: "text-red-700",
    description: "Installation finished, pending walkthrough",
    order: 10,
  },
  project_complete: {
    label: "Project Complete",
    shortLabel: "Complete",
    color: "#15803d",
    bgColor: "bg-green-100",
    borderColor: "border-green-400",
    textColor: "text-green-800",
    description: "Project signed off, collect final payment",
    order: 11,
  },
  lost: {
    label: "Lost",
    shortLabel: "Lost",
    color: "#9f1239",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    textColor: "text-rose-700",
    description: "Deal lost to competitor or declined",
    order: 12,
  },
  on_hold: {
    label: "On Hold",
    shortLabel: "Hold",
    color: "#78716c",
    bgColor: "bg-stone-50",
    borderColor: "border-stone-200",
    textColor: "text-stone-700",
    description: "Project paused by customer or team",
    order: 13,
  },
};

export const ACTIVE_PIPELINE_STAGES: PipelineStage[] = [
  "new_lead",
  "initial_contact",
  "measure_scheduled",
  "measure_complete",
  "design_review",
  "quote_sent",
  "deposit_paid",
  "materials_ordered",
  "delivery_scheduled",
  "install_scheduled",
  "install_complete",
  "project_complete",
];

// ─── Priority Metadata ────────────────────────────────────────────────────

export const PRIORITY_CONFIG: Record<TaskPriority, {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
  icon: string;
}> = {
  urgent: { label: "Urgent", color: "#dc2626", bgColor: "bg-red-50", textColor: "text-red-600", icon: "🔴" },
  high: { label: "High", color: "#d97706", bgColor: "bg-amber-50", textColor: "text-amber-600", icon: "🟠" },
  medium: { label: "Medium", color: "#2563eb", bgColor: "bg-blue-50", textColor: "text-blue-600", icon: "🔵" },
  low: { label: "Low", color: "#64748b", bgColor: "bg-slate-50", textColor: "text-slate-500", icon: "⚪" },
};

// ─── Source Labels ────────────────────────────────────────────────────────

export const SOURCE_LABELS: Record<LeadSource, string> = {
  website: "Website",
  referral: "Referral",
  google: "Google Ads",
  facebook: "Facebook",
  instagram: "Instagram",
  houzz: "Houzz",
  yelp: "Yelp",
  home_show: "Home Show",
  repeat_customer: "Repeat Customer",
  other: "Other",
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  cabinet: "Cabinets",
  closet: "Closet",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  whole_home: "Whole Home",
  garage: "Garage",
  office: "Home Office",
  laundry: "Laundry Room",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  admin: "Administrator",
  manager: "Sales Manager",
  sales: "Sales Rep",
  designer: "Designer",
  installer: "Installer",
  viewer: "Viewer",
};

// ─── AI Score Display ─────────────────────────────────────────────────────

export function getAiScoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Hot", color: "text-red-500" };
  if (score >= 60) return { label: "Warm", color: "text-amber-500" };
  if (score >= 40) return { label: "Cool", color: "text-blue-500" };
  return { label: "Cold", color: "text-slate-400" };
}

export function getAiScoreColor(score: number): string {
  if (score >= 80) return "#ef4444";
  if (score >= 60) return "#f59e0b";
  if (score >= 40) return "#3b82f6";
  return "#94a3b8";
}

// ─── Probability helpers ──────────────────────────────────────────────────

export const STAGE_PROBABILITIES: Partial<Record<PipelineStage, number>> = {
  new_lead: 10,
  initial_contact: 20,
  measure_scheduled: 35,
  measure_complete: 50,
  design_review: 60,
  quote_sent: 65,
  deposit_paid: 90,
  materials_ordered: 93,
  delivery_scheduled: 95,
  install_scheduled: 97,
  install_complete: 99,
  project_complete: 100,
  lost: 0,
  on_hold: 25,
};
