"use client";

import React from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Clock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Sparkles,
  Flame,
  Activity,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import {
  formatCurrency,
  formatRelativeDate,
  formatDate,
  PIPELINE_STAGES,
  getAiScoreColor,
  getAiScoreLabel,
  PROJECT_TYPE_LABELS,
} from "@/lib/utils";
import { MOCK_LEADS, MOCK_TASKS, MOCK_ANALYTICS, MOCK_EVENTS, CURRENT_USER } from "@/lib/mock-data";

const STAT_CARDS = [
  {
    title: "Pipeline Value",
    value: "$618,700",
    change: "+12.4%",
    trend: "up",
    icon: DollarSign,
    color: "text-primary",
    bg: "bg-primary/10",
    sub: "Total active opportunities",
  },
  {
    title: "New Leads (30d)",
    value: "12",
    change: "+3 vs last month",
    trend: "up",
    icon: Users,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    sub: "Across all sources",
  },
  {
    title: "Win Rate",
    value: "34.2%",
    change: "+2.1% vs last month",
    trend: "up",
    icon: Target,
    color: "text-violet-600",
    bg: "bg-violet-50",
    sub: "Quote to close",
  },
  {
    title: "Avg. Sales Cycle",
    value: "28 days",
    change: "-3 days vs avg",
    trend: "up",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
    sub: "Lead to closed won",
  },
];

const HOT_LEADS = MOCK_LEADS
  .filter((l) => (l.aiScore || 0) >= 70 && l.stage !== "project_complete" && l.stage !== "lost")
  .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0))
  .slice(0, 4);

const URGENT_TASKS = MOCK_TASKS
  .filter((t) => t.status !== "done" && (t.priority === "urgent" || t.priority === "high"))
  .slice(0, 4);

const TODAY_EVENTS = MOCK_EVENTS.filter((e) => {
  const today = new Date();
  const eventDate = new Date(e.startDate);
  return (
    eventDate.getFullYear() === today.getFullYear() &&
    eventDate.getMonth() === today.getMonth() &&
    eventDate.getDate() === today.getDate()
  );
}).concat(
  MOCK_EVENTS.filter((e) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const eventDate = new Date(e.startDate);
    return (
      eventDate.getFullYear() === tomorrow.getFullYear() &&
      eventDate.getMonth() === tomorrow.getMonth() &&
      eventDate.getDate() === tomorrow.getDate()
    );
  })
).slice(0, 4);

const SOURCE_COLORS = [
  "#2563eb", "#059669", "#7c3aed", "#d97706", "#dc2626",
  "#0891b2", "#c026d3", "#16a34a", "#ea580c", "#64748b",
];

export default function DashboardPage() {
  const revenue = MOCK_ANALYTICS.revenueByMonth;
  const sourceData = Object.entries(MOCK_ANALYTICS.leadsBySource)
    .map(([source, count]) => ({ name: source, value: count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const projectTypeData = Object.entries(MOCK_ANALYTICS.leadsByProjectType)
    .map(([type, count]) => ({
      name: PROJECT_TYPE_LABELS[type as keyof typeof PROJECT_TYPE_LABELS],
      value: count,
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Dashboard"
        subtitle={`Good morning, ${CURRENT_USER.name.split(" ")[0]} — here's your overview`}
      />

      <div className="pt-14 p-5 space-y-5 animate-fade-in">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="relative overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.bg}`}>
                      <Icon className={`h-4.5 w-4.5 ${stat.color}`} />
                    </div>
                    <div className={`flex items-center gap-1 text-xs font-medium ${
                      stat.trend === "up" ? "text-emerald-600" : "text-red-500"
                    }`}>
                      {stat.trend === "up" ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      <span>{stat.change}</span>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-2xl font-bold text-foreground tabular-nums">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Revenue Trend</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Closed deals by month</CardDescription>
                </div>
                <Badge variant="muted" className="text-xs">
                  <Activity className="h-3 w-3 mr-1" />
                  Last 6 months
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={revenue} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "12px",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                    }}
                    formatter={(value: unknown) => [formatCurrency(value as number), "Revenue"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fill="url(#revenueGrad)"
                    dot={{ fill: "#2563eb", r: 3, strokeWidth: 0 }}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Lead Sources */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Lead Sources</CardTitle>
              <CardDescription className="text-xs">Distribution by channel</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sourceData.map((_, idx) => (
                      <Cell key={idx} fill={SOURCE_COLORS[idx]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {sourceData.map((s, idx) => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ background: SOURCE_COLORS[idx] }}
                      />
                      <span className="text-xs text-muted-foreground capitalize">
                        {s.name.replace("_", " ")}
                      </span>
                    </div>
                    <span className="text-xs font-medium tabular-nums">{s.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* AI Hot Leads */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-50">
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                  </div>
                  <CardTitle className="text-base">AI Hot Leads</CardTitle>
                </div>
                <Link href="/pipeline" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  View all <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <CardDescription className="text-xs">Highest probability to close</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              {HOT_LEADS.map((lead) => {
                const score = lead.aiScore || 0;
                const scoreInfo = getAiScoreLabel(score);
                const stageInfo = PIPELINE_STAGES[lead.stage];
                return (
                  <Link
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="flex items-start gap-3 rounded-lg p-2.5 hover:bg-muted transition-colors group"
                  >
                    <div
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ background: getAiScoreColor(score) }}
                    >
                      {score}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {lead.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                        {lead.customer?.firstName} {lead.customer?.lastName}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          className={`text-[9px] px-1.5 py-0 h-4 ${stageInfo.bgColor} ${stageInfo.textColor} border ${stageInfo.borderColor}`}
                          variant="outline"
                        >
                          {stageInfo.shortLabel}
                        </Badge>
                        <span className={`text-[10px] font-semibold ${scoreInfo.color}`}>
                          {scoreInfo.label}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-foreground tabular-nums">
                        {formatCurrency(lead.estimatedValue || 0)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          {/* Urgent Tasks */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-50">
                    <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                  </div>
                  <CardTitle className="text-base">Action Required</CardTitle>
                </div>
                <Link href="/tasks" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  View all <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <CardDescription className="text-xs">Tasks needing immediate attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              {URGENT_TASKS.map((task) => (
                <Link
                  key={task.id}
                  href="/tasks"
                  className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-muted transition-colors group"
                >
                  <div className={`mt-0.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                    task.priority === "urgent" ? "bg-red-500" : "bg-amber-500"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {task.lead && (
                        <span className="text-[10px] text-muted-foreground truncate">
                          {task.lead.customer?.firstName} {task.lead.customer?.lastName}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="text-[10px] text-muted-foreground ml-auto shrink-0">
                          {formatRelativeDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Upcoming Schedule */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50">
                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  </div>
                  <CardTitle className="text-base">Upcoming</CardTitle>
                </div>
                <Link href="/calendar" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  Calendar <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <CardDescription className="text-xs">Today and tomorrow</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              {TODAY_EVENTS.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Calendar className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-xs text-muted-foreground">No upcoming events</p>
                </div>
              ) : (
                TODAY_EVENTS.map((event) => (
                  <Link
                    key={event.id}
                    href="/calendar"
                    className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-muted transition-colors group"
                  >
                    <div
                      className="mt-0.5 h-8 w-1 rounded-full shrink-0"
                      style={{ background: event.color || "#2563eb" }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {event.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {formatDate(event.startDate, "EEE, MMM d • h:mm a")}
                      </p>
                      {event.location && (
                        <p className="text-[10px] text-muted-foreground/70 truncate">{event.location}</p>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Project Type Bar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Projects by Type</CardTitle>
              <CardDescription className="text-xs">Active leads by project category</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={projectTypeData} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={true} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* AI Insight Card */}
          <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 to-violet-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16" />
            <CardHeader className="pb-3 relative">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-xs font-semibold text-primary uppercase tracking-wider">AI Insight</span>
              </div>
              <CardTitle className="text-base">Weekly Recommendation</CardTitle>
            </CardHeader>
            <CardContent className="relative pb-4 space-y-3">
              <p className="text-sm text-foreground/80 leading-relaxed">
                <span className="font-semibold text-foreground">3 quotes</span> have been pending for over 7 days
                without follow-up. The Kim Luxury Home project has the highest close probability — consider a
                personal outreach call this week.
              </p>
              <div className="space-y-2">
                {[
                  { text: "Follow up with Kim on design finalization", priority: "urgent" },
                  { text: "Walsh quote 9 days old — send reminder", priority: "high" },
                  { text: "Schedule Sterling measurement soon", priority: "medium" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
                      item.priority === "urgent" ? "text-red-500" :
                      item.priority === "high" ? "text-amber-500" : "text-emerald-500"
                    }`} />
                    <span className="text-xs text-foreground/80">{item.text}</span>
                  </div>
                ))}
              </div>
              <Button size="sm" variant="outline" className="w-full mt-2 text-xs border-primary/20 text-primary hover:bg-primary/5">
                <Sparkles className="h-3 w-3" />
                Generate AI Follow-ups
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Top Performers */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Team Performance</CardTitle>
                <CardDescription className="text-xs">This month's standings</CardDescription>
              </div>
              <Link href="/team" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                View team <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="space-y-3">
              {MOCK_ANALYTICS.topPerformers.map((performer, i) => (
                <div key={performer.userId} className="flex items-center gap-3">
                  <span className={`text-sm font-bold tabular-nums w-4 text-center ${
                    i === 0 ? "text-amber-500" : i === 1 ? "text-slate-400" : "text-amber-700"
                  }`}>
                    {i + 1}
                  </span>
                  <UserAvatar name={performer.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-foreground">{performer.name}</p>
                      <p className="text-sm font-semibold text-foreground tabular-nums">
                        {formatCurrency(performer.revenue)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden mr-3">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{
                            width: `${(performer.revenue / MOCK_ANALYTICS.topPerformers[0].revenue) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">{performer.deals} deals</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
