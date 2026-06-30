// ─── Core Domain Types ─────────────────────────────────────────────────────

export type UserRole = "owner" | "admin" | "manager" | "sales" | "designer" | "installer" | "viewer";

export type ProjectType = "cabinet" | "closet" | "kitchen" | "bathroom" | "whole_home" | "garage" | "office" | "laundry";

export type LeadSource = "website" | "referral" | "google" | "facebook" | "instagram" | "houzz" | "yelp" | "home_show" | "repeat_customer" | "other";

export type PipelineStage =
  | "new_lead"
  | "initial_contact"
  | "measure_scheduled"
  | "measure_complete"
  | "design_review"
  | "quote_sent"
  | "deposit_paid"
  | "materials_ordered"
  | "delivery_scheduled"
  | "install_scheduled"
  | "install_complete"
  | "project_complete"
  | "lost"
  | "on_hold";

export type TaskPriority = "urgent" | "high" | "medium" | "low";
export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";

export type DocumentType = "quote" | "contract" | "design" | "photo" | "measurement" | "invoice" | "permit" | "other";

export type ActivityType =
  | "call"
  | "email"
  | "text"
  | "meeting"
  | "note"
  | "stage_change"
  | "document_upload"
  | "task_created"
  | "task_completed"
  | "ai_follow_up"
  | "reminder_set";

// ─── Company / Workspace ───────────────────────────────────────────────────

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: Address;
  timezone: string;
  currency: string;
  plan: "starter" | "pro" | "enterprise";
  settings: CompanySettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanySettings {
  pipelineStages: PipelineStageConfig[];
  projectTypes: ProjectType[];
  leadSources: LeadSource[];
  defaultFollowUpDays: number;
  aiEnabled: boolean;
  notificationsEnabled: boolean;
  requireDeposit: boolean;
  depositPercentage: number;
  taxRate: number;
  quoteValidDays: number;
  brandColor: string;
}

export interface PipelineStageConfig {
  id: PipelineStage;
  label: string;
  color: string;
  order: number;
  isDefault: boolean;
  automations?: StageAutomation[];
}

export interface StageAutomation {
  trigger: "on_enter" | "after_days";
  days?: number;
  action: "send_email" | "create_task" | "send_sms" | "assign_team";
  template?: string;
}

// ─── Users & Team ─────────────────────────────────────────────────────────

export interface User {
  id: string;
  companyId: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  phone?: string;
  title?: string;
  isActive: boolean;
  lastSeenAt?: Date;
  createdAt: Date;
}

// ─── Customer / Lead ───────────────────────────────────────────────────────

export interface Customer {
  id: string;
  companyId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  altPhone?: string;
  address?: Address;
  source: LeadSource;
  tags: string[];
  notes?: string;
  avatar?: string;
  totalProjects: number;
  totalValue: number;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

// ─── Lead / Opportunity ────────────────────────────────────────────────────

export interface Lead {
  id: string;
  companyId: string;
  customerId: string;
  customer?: Customer;
  title: string;
  projectType: ProjectType;
  stage: PipelineStage;
  priority: TaskPriority;
  assignedToId?: string;
  assignedTo?: User;
  estimatedValue?: number;
  probability?: number;
  aiScore?: number;
  aiScoreReason?: string;
  source: LeadSource;
  tags: string[];
  description?: string;
  address?: Address;
  roomCount?: number;
  squareFootage?: number;
  expectedCloseDate?: Date;
  measureDate?: Date;
  installDate?: Date;
  depositAmount?: number;
  depositPaidAt?: Date;
  quoteAmount?: number;
  quoteSentAt?: Date;
  orderDate?: Date;
  completedAt?: Date;
  lostReason?: string;
  lostAt?: Date;
  stageUpdatedAt: Date;
  lastActivityAt?: Date;
  nextFollowUpAt?: Date;
  activities?: Activity[];
  tasks?: Task[];
  documents?: Document[];
  notes?: Note[];
  createdAt: Date;
  updatedAt: Date;
}

// ─── Activities ────────────────────────────────────────────────────────────

export interface Activity {
  id: string;
  leadId: string;
  companyId: string;
  userId?: string;
  user?: User;
  type: ActivityType;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  isAiGenerated?: boolean;
  createdAt: Date;
}

// ─── Tasks ────────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  companyId: string;
  leadId?: string;
  lead?: Lead;
  assignedToId?: string;
  assignedTo?: User;
  createdById: string;
  createdBy?: User;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  completedAt?: Date;
  isRecurring?: boolean;
  recurringRule?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ─── Notes ────────────────────────────────────────────────────────────────

export interface Note {
  id: string;
  leadId: string;
  companyId: string;
  userId: string;
  user?: User;
  content: string;
  isPinned: boolean;
  isAiGenerated?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Documents ────────────────────────────────────────────────────────────

export interface Document {
  id: string;
  leadId: string;
  companyId: string;
  uploadedById: string;
  uploadedBy?: User;
  name: string;
  type: DocumentType;
  url: string;
  size: number;
  mimeType: string;
  description?: string;
  version?: number;
  createdAt: Date;
}

// ─── Calendar Events ──────────────────────────────────────────────────────

export interface CalendarEvent {
  id: string;
  companyId: string;
  leadId?: string;
  lead?: Lead;
  userId: string;
  user?: User;
  title: string;
  description?: string;
  type: "measurement" | "installation" | "design_review" | "delivery" | "meeting" | "call" | "other";
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  location?: string;
  attendees?: string[];
  color?: string;
  isRecurring?: boolean;
  reminderMinutes?: number[];
  createdAt: Date;
}

// ─── Analytics ────────────────────────────────────────────────────────────

export interface AnalyticsSummary {
  period: "day" | "week" | "month" | "quarter" | "year";
  totalLeads: number;
  newLeads: number;
  wonDeals: number;
  lostDeals: number;
  totalRevenue: number;
  avgDealValue: number;
  conversionRate: number;
  avgSalesCycle: number;
  pipelineValue: number;
  leadsByStage: Record<PipelineStage, number>;
  leadsBySource: Record<LeadSource, number>;
  leadsByProjectType: Record<ProjectType, number>;
  revenueByMonth: { month: string; revenue: number; deals: number }[];
  topPerformers: { userId: string; name: string; deals: number; revenue: number }[];
}

// ─── AI Features ──────────────────────────────────────────────────────────

export interface AiLeadScore {
  score: number;
  confidence: "high" | "medium" | "low";
  factors: {
    positive: string[];
    negative: string[];
    neutral: string[];
  };
  recommendation: string;
  nextBestAction: string;
  generatedAt: Date;
}

export interface AiFollowUp {
  id: string;
  leadId: string;
  channel: "email" | "sms" | "call_script";
  subject?: string;
  content: string;
  tone: "professional" | "friendly" | "urgent";
  scheduledFor?: Date;
  sentAt?: Date;
  isApproved: boolean;
  generatedAt: Date;
}

// ─── Homeowner Portal ─────────────────────────────────────────────────────

export interface HomeownerPortal {
  leadId: string;
  token: string;
  isEnabled: boolean;
  showTimeline: boolean;
  showDocuments: boolean;
  showInvoice: boolean;
  expiresAt?: Date;
  lastViewedAt?: Date;
}

// ─── Notifications ────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  userId: string;
  companyId: string;
  type: "lead_assigned" | "task_due" | "stage_change" | "document_shared" | "ai_follow_up" | "reminder" | "mention";
  title: string;
  message: string;
  leadId?: string;
  taskId?: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: Date;
}

// ─── UI State Types ───────────────────────────────────────────────────────

export interface PipelineColumn {
  stage: PipelineStage;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  leads: Lead[];
  totalValue: number;
  count: number;
}

export interface KanbanDragResult {
  draggableId: string;
  source: { droppableId: string; index: number };
  destination: { droppableId: string; index: number } | null;
}

export interface FilterState {
  search: string;
  stages: PipelineStage[];
  projectTypes: ProjectType[];
  assignedTo: string[];
  sources: LeadSource[];
  priority: TaskPriority[];
  dateRange: { from?: Date; to?: Date };
  minValue?: number;
  maxValue?: number;
}

export interface SortState {
  field: "createdAt" | "updatedAt" | "estimatedValue" | "aiScore" | "expectedCloseDate" | "priority";
  direction: "asc" | "desc";
}

// ─── API Response Types ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  hasMore: boolean;
}
