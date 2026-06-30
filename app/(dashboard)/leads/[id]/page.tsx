"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Calendar,
  User,
  Sparkles,
  FileText,
  CheckSquare,
  MessageSquare,
  Activity,
  Edit,
  MoreHorizontal,
  Clock,
  TrendingUp,
  ChevronRight,
  Send,
  Plus,
  Star,
  Home,
  Ruler,
  Package,
  Hammer,
  Check,
  AlertCircle,
  ExternalLink,
  Copy,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  formatCurrency,
  formatDate,
  formatRelativeDate,
  PIPELINE_STAGES,
  ACTIVE_PIPELINE_STAGES,
  PROJECT_TYPE_LABELS,
  SOURCE_LABELS,
  getAiScoreColor,
  getAiScoreLabel,
  cn,
} from "@/lib/utils";
import { MOCK_LEADS, MOCK_ACTIVITIES, MOCK_TASKS } from "@/lib/mock-data";
import type { PipelineStage } from "@/types";

const PIPELINE_STEPS = ACTIVE_PIPELINE_STAGES.filter(
  (s) => !["lost", "on_hold"].includes(s)
);

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  call: Phone,
  email: Mail,
  text: MessageSquare,
  meeting: Calendar,
  note: MessageSquare,
  stage_change: TrendingUp,
  document_upload: FileText,
  task_created: CheckSquare,
  task_completed: Check,
  ai_follow_up: Sparkles,
  reminder_set: Clock,
};

const ACTIVITY_COLORS: Record<string, string> = {
  call: "bg-green-50 text-green-600",
  email: "bg-blue-50 text-blue-600",
  text: "bg-indigo-50 text-indigo-600",
  meeting: "bg-violet-50 text-violet-600",
  note: "bg-slate-50 text-slate-600",
  stage_change: "bg-emerald-50 text-emerald-600",
  document_upload: "bg-amber-50 text-amber-600",
  task_created: "bg-cyan-50 text-cyan-600",
  task_completed: "bg-green-50 text-green-600",
  ai_follow_up: "bg-purple-50 text-purple-600",
  reminder_set: "bg-orange-50 text-orange-600",
};

type TabId = "overview" | "activity" | "tasks" | "documents" | "notes" | "ai";

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [note, setNote] = useState("");
  const [aiFollowUpVisible, setAiFollowUpVisible] = useState(false);

  const lead = MOCK_LEADS.find((l) => l.id === id);
  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Lead not found.</p>
        <Button asChild variant="ghost" className="mt-4" size="sm">
          <Link href="/leads"><ArrowLeft className="h-4 w-4 mr-2" />Back to Leads</Link>
        </Button>
      </div>
    );
  }

  const activities = MOCK_ACTIVITIES.filter((a) => a.leadId === id);
  const tasks = MOCK_TASKS.filter((t) => t.leadId === id);
  const stageInfo = PIPELINE_STAGES[lead.stage];
  const aiScore = lead.aiScore || 0;
  const scoreInfo = getAiScoreLabel(aiScore);
  const currentStepIndex = PIPELINE_STEPS.indexOf(lead.stage as (typeof PIPELINE_STEPS)[number]);

  const TABS: { id: TabId; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "activity", label: "Activity", count: activities.length },
    { id: "tasks", label: "Tasks", count: tasks.length },
    { id: "documents", label: "Documents", count: 3 },
    { id: "notes", label: "Notes" },
    { id: "ai", label: "AI Insights" },
  ];

  const AI_FOLLOW_UP = `Hi ${lead.customer?.firstName},

Thank you for considering ${lead.projectType === "kitchen" ? "your kitchen remodel" : "your project"} with us! I wanted to follow up on our recent conversation and check if you had any questions about the design or pricing we discussed.

We've helped many families in ${lead.customer?.address?.city || "your area"} transform their spaces, and I'd love to do the same for you.

I'm available for a quick 15-minute call this week to answer any questions — just let me know what time works best.

Best regards,
Mike Davis
BuildFlow AI | (555) 100-1002`;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top Header */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-5 h-14">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="icon-sm">
              <Link href="/leads"><ArrowLeft className="h-4 w-4" /></Link>
            </Button>
            <div className="flex items-center gap-2">
              <Badge
                className={`text-xs ${stageInfo.bgColor} ${stageInfo.textColor} border ${stageInfo.borderColor}`}
                variant="outline"
              >
                {stageInfo.label}
              </Badge>
              <h1 className="text-sm font-semibold text-foreground truncate max-w-sm">
                {lead.title}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="gap-1.5 h-8 text-xs">
              <Phone className="h-3.5 w-3.5" /> Call
            </Button>
            <Button variant="ghost" size="sm" className="gap-1.5 h-8 text-xs">
              <Mail className="h-3.5 w-3.5" /> Email
            </Button>
            <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => setAiFollowUpVisible(true)}>
              <Sparkles className="h-3.5 w-3.5" /> AI Follow-up
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem><Edit className="h-3.5 w-3.5" /> Edit Lead</DropdownMenuItem>
                <DropdownMenuItem><Copy className="h-3.5 w-3.5" /> Duplicate</DropdownMenuItem>
                <DropdownMenuItem>
                  <ExternalLink className="h-3.5 w-3.5" /> Homeowner Portal
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive>Mark as Lost</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Pipeline Progress */}
        <div className="px-5 pb-3 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-0 min-w-max">
            {PIPELINE_STEPS.map((stage, idx) => {
              const info = PIPELINE_STAGES[stage];
              const isComplete = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const isFuture = idx > currentStepIndex;
              return (
                <React.Fragment key={stage}>
                  <div
                    className={cn(
                      "flex flex-col items-center gap-1 cursor-pointer group",
                      isFuture && "opacity-40"
                    )}
                    title={info.label}
                  >
                    <div className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition-all",
                      isComplete && "bg-emerald-500 text-white",
                      isCurrent && "ring-2 ring-primary ring-offset-2",
                      isCurrent && `text-white`,
                      isFuture && "bg-muted text-muted-foreground"
                    )}
                    style={isCurrent ? { background: info.color } : undefined}
                    >
                      {isComplete ? <Check className="h-3 w-3" /> : idx + 1}
                    </div>
                    <span className={cn(
                      "text-[9px] font-medium whitespace-nowrap",
                      isCurrent ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {info.shortLabel}
                    </span>
                  </div>
                  {idx < PIPELINE_STEPS.length - 1 && (
                    <div className={cn(
                      "h-0.5 w-6 mb-3 transition-colors",
                      idx < currentStepIndex ? "bg-emerald-400" : "bg-muted"
                    )} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Tabs */}
          <div className="sticky top-0 z-10 bg-background border-b border-border px-5">
            <div className="flex gap-1 overflow-x-auto scrollbar-none py-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    activeTab === tab.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={cn(
                      "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold",
                      activeTab === tab.id ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    )}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <>
                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      icon: DollarSign,
                      label: "Estimated Value",
                      value: formatCurrency(lead.estimatedValue || 0),
                      color: "text-primary",
                      bg: "bg-primary/10",
                    },
                    {
                      icon: TrendingUp,
                      label: "Win Probability",
                      value: `${lead.probability || 0}%`,
                      color: "text-emerald-600",
                      bg: "bg-emerald-50",
                    },
                    {
                      icon: Sparkles,
                      label: "AI Score",
                      value: `${aiScore} / 100`,
                      color: scoreInfo.color,
                      bg: "bg-purple-50",
                    },
                    {
                      icon: Ruler,
                      label: "Square Footage",
                      value: lead.squareFootage ? `${lead.squareFootage} sq ft` : "—",
                      color: "text-blue-600",
                      bg: "bg-blue-50",
                    },
                  ].map((metric) => {
                    const Icon = metric.icon;
                    return (
                      <Card key={metric.label}>
                        <CardContent className="p-3.5">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${metric.bg} mb-2`}>
                            <Icon className={`h-4 w-4 ${metric.color}`} />
                          </div>
                          <p className="text-lg font-bold text-foreground tabular-nums">{metric.value}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{metric.label}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Customer & Project Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" /> Customer
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5 pb-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={`${lead.customer?.firstName} ${lead.customer?.lastName}`} size="lg" />
                        <div>
                          <p className="font-semibold text-foreground">
                            {lead.customer?.firstName} {lead.customer?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Customer since {formatDate(lead.customer?.createdAt || new Date(), "MMM yyyy")}
                          </p>
                        </div>
                      </div>
                      {lead.customer?.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                          <a href={`tel:${lead.customer.phone}`} className="text-primary hover:underline">
                            {lead.customer.phone}
                          </a>
                        </div>
                      )}
                      {lead.customer?.email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                          <a href={`mailto:${lead.customer.email}`} className="text-primary hover:underline truncate">
                            {lead.customer.email}
                          </a>
                        </div>
                      )}
                      {lead.address && (
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                          <span className="text-foreground/80">
                            {lead.address.street}<br />
                            {lead.address.city}, {lead.address.state} {lead.address.zip}
                          </span>
                        </div>
                      )}
                      <Button size="sm" variant="outline" className="w-full text-xs h-8 mt-2" asChild>
                        <Link href={`/customers/${lead.customerId}`}>
                          View Customer Profile <ChevronRight className="h-3 w-3 ml-auto" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Home className="h-4 w-4 text-muted-foreground" /> Project Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5 pb-4">
                      {[
                        { label: "Project Type", value: PROJECT_TYPE_LABELS[lead.projectType] },
                        { label: "Source", value: SOURCE_LABELS[lead.source] },
                        { label: "Priority", value: lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1) },
                        { label: "Rooms", value: lead.roomCount ? `${lead.roomCount} room${lead.roomCount > 1 ? "s" : ""}` : "—" },
                        { label: "Expected Close", value: lead.expectedCloseDate ? formatDate(lead.expectedCloseDate) : "—" },
                        { label: "Assigned To", value: lead.assignedTo?.name || "Unassigned" },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                          <span className="text-xs text-muted-foreground">{item.label}</span>
                          <span className="text-xs font-medium text-foreground">{item.value}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Timeline / Milestones */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" /> Project Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        {
                          icon: Calendar,
                          label: "Lead Created",
                          date: lead.createdAt,
                          done: true,
                          color: "text-slate-500",
                          bg: "bg-slate-50",
                        },
                        {
                          icon: Ruler,
                          label: "Measurement",
                          date: lead.measureDate,
                          done: !!lead.measureDate,
                          color: "text-violet-600",
                          bg: "bg-violet-50",
                        },
                        {
                          icon: DollarSign,
                          label: "Quote Sent",
                          date: lead.quoteSentAt,
                          done: !!lead.quoteSentAt,
                          color: "text-amber-600",
                          bg: "bg-amber-50",
                        },
                        {
                          icon: Package,
                          label: "Materials Ordered",
                          date: lead.orderDate,
                          done: !!lead.orderDate,
                          color: "text-green-600",
                          bg: "bg-green-50",
                        },
                        {
                          icon: Hammer,
                          label: "Installation",
                          date: lead.installDate,
                          done: !!lead.installDate,
                          color: "text-orange-600",
                          bg: "bg-orange-50",
                        },
                        {
                          icon: Check,
                          label: "Completed",
                          date: lead.completedAt,
                          done: !!lead.completedAt,
                          color: "text-emerald-600",
                          bg: "bg-emerald-50",
                        },
                      ].map((milestone) => {
                        const Icon = milestone.icon;
                        return (
                          <div
                            key={milestone.label}
                            className={cn(
                              "flex flex-col gap-1.5 rounded-xl p-3 border",
                              milestone.done
                                ? "border-emerald-200 bg-emerald-50/50"
                                : "border-border bg-muted/30 opacity-60"
                            )}
                          >
                            <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${milestone.bg}`}>
                              <Icon className={`h-3.5 w-3.5 ${milestone.color}`} />
                            </div>
                            <p className="text-[10px] font-medium text-foreground">{milestone.label}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {milestone.date ? formatDate(milestone.date, "MMM d, yyyy") : "Pending"}
                            </p>
                            {milestone.done && (
                              <Check className="h-3 w-3 text-emerald-500" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Description */}
                {lead.description && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Project Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="pb-4">
                      <p className="text-sm text-foreground/80 leading-relaxed">{lead.description}</p>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* Activity Tab */}
            {activeTab === "activity" && (
              <div className="space-y-3">
                {/* Add Note */}
                <Card>
                  <CardContent className="p-3.5">
                    <div className="flex gap-3">
                      <UserAvatar name="Sarah Johnson" size="sm" />
                      <div className="flex-1">
                        <textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Add a note, log a call, or record a meeting..."
                          className="w-full resize-none rounded-lg border border-border bg-muted/30 p-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-20"
                        />
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex gap-1">
                            {["Call", "Email", "Meeting", "Note"].map((type) => (
                              <button
                                key={type}
                                className="rounded-md px-2 py-1 text-[10px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-transparent hover:border-border"
                              >
                                {type}
                              </button>
                            ))}
                          </div>
                          <Button size="sm" className="h-7 text-xs gap-1" disabled={!note}>
                            <Send className="h-3 w-3" /> Log
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Activity Feed */}
                <div className="space-y-2">
                  {[...activities].reverse().map((activity) => {
                    const Icon = ACTIVITY_ICONS[activity.type] || Activity;
                    const colorClass = ACTIVITY_COLORS[activity.type] || "bg-slate-50 text-slate-600";
                    return (
                      <div key={activity.id} className="flex gap-3 group">
                        <div className="flex flex-col items-center">
                          <div className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 ${colorClass}`}>
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="mt-1 h-full w-px bg-border group-last:hidden" />
                        </div>
                        <div className="pb-4 flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs font-semibold text-foreground">{activity.title}</p>
                              {activity.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                  {activity.description}
                                </p>
                              )}
                            </div>
                            <span className="text-[10px] text-muted-foreground shrink-0 ml-4">
                              {formatRelativeDate(activity.createdAt)}
                            </span>
                          </div>
                          {activity.user && (
                            <div className="flex items-center gap-1 mt-1.5">
                              <UserAvatar name={activity.user.name} size="xs" />
                              <span className="text-[10px] text-muted-foreground">{activity.user.name}</span>
                              {activity.isAiGenerated && (
                                <Badge variant="muted" size="sm" className="text-[9px] px-1">
                                  <Sparkles className="h-2 w-2 mr-0.5" />AI
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {activities.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Activity className="h-8 w-8 text-muted-foreground/30 mb-3" />
                      <p className="text-sm text-muted-foreground">No activities yet</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Log your first interaction above</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tasks Tab */}
            {activeTab === "tasks" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-foreground">{tasks.length} task{tasks.length !== 1 ? "s" : ""}</h3>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                    <Plus className="h-3 w-3" /> Add Task
                  </Button>
                </div>
                {tasks.map((task) => (
                  <Card key={task.id}>
                    <CardContent className="p-3.5">
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 h-4 w-4 rounded border-2 flex items-center justify-center shrink-0 ${
                          task.status === "done" ? "bg-primary border-primary" : "border-border"
                        }`}>
                          {task.status === "done" && <Check className="h-2.5 w-2.5 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${task.status === "done" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge
                              variant={task.priority === "urgent" ? "destructive" : task.priority === "high" ? "warning" : "muted"}
                              size="sm"
                              className="text-[10px]"
                            >
                              {task.priority}
                            </Badge>
                            {task.dueDate && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <Calendar className="h-2.5 w-2.5" />
                                {formatDate(task.dueDate, "MMM d")}
                              </span>
                            )}
                            {task.assignedTo && (
                              <div className="flex items-center gap-1 ml-auto">
                                <UserAvatar name={task.assignedTo.name} size="xs" />
                                <span className="text-[10px] text-muted-foreground">{task.assignedTo.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {tasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <CheckSquare className="h-8 w-8 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">No tasks yet</p>
                    <Button size="sm" variant="outline" className="mt-3 h-7 text-xs gap-1">
                      <Plus className="h-3 w-3" /> Create Task
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* AI Insights Tab */}
            {activeTab === "ai" && (
              <div className="space-y-4">
                {/* Score Card */}
                <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-violet-50/30">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white"
                        style={{ background: getAiScoreColor(aiScore) }}
                      >
                        {aiScore}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-lg font-bold text-foreground">AI Lead Score</p>
                          <Badge
                            className={`text-xs font-bold ${scoreInfo.color}`}
                            variant="muted"
                          >
                            {scoreInfo.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{lead.aiScoreReason}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Factors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-emerald-600 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" /> Positive Signals
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 pb-4">
                      {["Engaged with pricing information", "Multiple touchpoints within 7 days", "High-value neighborhood", "Referral source (higher close rate)"].map((s, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          <p className="text-xs text-foreground/80">{s}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-amber-600 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" /> Watch Points
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 pb-4">
                      {["Last response was 3+ days ago", "No decision maker identified yet", "Competing quotes may be in play"].map((s, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <AlertCircle className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                          <p className="text-xs text-foreground/80">{s}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* AI Follow-up */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" /> AI-Generated Follow-up
                      </CardTitle>
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                        <RefreshCw className="h-3 w-3" /> Regenerate
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Personalized for {lead.customer?.firstName}</p>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="rounded-xl bg-muted/50 border border-border p-4">
                      <pre className="text-xs text-foreground/80 whitespace-pre-wrap font-sans leading-relaxed">
                        {AI_FOLLOW_UP}
                      </pre>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" className="flex-1 gap-1.5 text-xs">
                        <Send className="h-3 w-3" /> Send Email
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs gap-1.5">
                        <Copy className="h-3 w-3" /> Copy
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Next Best Action */}
                <Card className="border-emerald-200 bg-emerald-50/30">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 shrink-0">
                        <Star className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Recommended Next Action</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          Schedule a 15-minute design review call for this week. The lead's engagement score
                          drops significantly after 7 days without personal contact.
                        </p>
                        <Button size="sm" className="mt-2 h-7 text-xs gap-1">
                          <Calendar className="h-3 w-3" /> Schedule Call
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === "documents" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">3 documents</h3>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                    <Plus className="h-3 w-3" /> Upload
                  </Button>
                </div>
                {[
                  { name: "Initial Measurement Sheet.pdf", type: "measurement", size: "2.4 MB", date: new Date("2025-01-10") },
                  { name: "Design Proposal v2.pdf", type: "design", size: "8.1 MB", date: new Date("2025-01-14") },
                  { name: "Quote #Q-2025-0142.pdf", type: "quote", size: "1.2 MB", date: new Date("2025-01-15") },
                ].map((doc, i) => (
                  <Card key={i} hover>
                    <CardContent className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 border border-red-100 shrink-0">
                          <FileText className="h-5 w-5 text-red-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="muted" size="sm" className="text-[10px] capitalize">{doc.type}</Badge>
                            <span className="text-[10px] text-muted-foreground">{doc.size}</span>
                            <span className="text-[10px] text-muted-foreground">· {formatDate(doc.date)}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon-sm" className="shrink-0">
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Notes Tab */}
            {activeTab === "notes" && (
              <div className="space-y-3">
                <Card>
                  <CardContent className="p-3.5">
                    <textarea
                      placeholder="Add a private note..."
                      className="w-full resize-none rounded-lg border border-border bg-muted/30 p-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-24"
                    />
                    <div className="flex justify-end mt-2">
                      <Button size="sm" className="h-7 text-xs gap-1">
                        <Plus className="h-3 w-3" /> Save Note
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-l-2 border-l-amber-400">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        VIP Client Note: David works in tech, very detail-oriented. Prefers digital communication.
                        Wife (Angela) is the decision maker.
                      </p>
                      <Badge variant="warning" size="sm" className="text-[10px] shrink-0">Pinned</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <UserAvatar name="Mike Davis" size="xs" />
                      <span className="text-[10px] text-muted-foreground">Mike Davis · Jan 5, 2025</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="hidden xl:flex w-72 border-l border-border overflow-y-auto p-4 flex-col gap-4">
          {/* Stage Actions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Move Stage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 pb-3">
              {ACTIVE_PIPELINE_STAGES.slice(0, 6).map((s) => {
                const info = PIPELINE_STAGES[s];
                const isCurrent = s === lead.stage;
                return (
                  <button
                    key={s}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors text-left",
                      isCurrent
                        ? `${info.bgColor} ${info.textColor} font-semibold`
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: info.color }} />
                    {info.label}
                    {isCurrent && <Check className="h-3 w-3 ml-auto" />}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Quick Info */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Quick Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pb-3">
              {[
                { label: "Created", value: formatRelativeDate(lead.createdAt) },
                { label: "Last Activity", value: lead.lastActivityAt ? formatRelativeDate(lead.lastActivityAt) : "—" },
                { label: "Next Follow-up", value: lead.nextFollowUpAt ? formatRelativeDate(lead.nextFollowUpAt) : "—" },
                { label: "Days in Stage", value: `${Math.floor((Date.now() - new Date(lead.stageUpdatedAt).getTime()) / (1000 * 60 * 60 * 24))} days` },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{item.label}</span>
                  <span className="text-[10px] font-medium text-foreground">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Homeowner Portal */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4 text-center">
              <Home className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-xs font-semibold text-foreground">Homeowner Portal</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 mb-3">
                Share project progress with your customer
              </p>
              <Button size="sm" className="w-full h-7 text-xs gap-1">
                <ExternalLink className="h-3 w-3" /> Open Portal
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Download({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
