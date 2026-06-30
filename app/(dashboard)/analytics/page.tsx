"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Clock,
  BarChart3,
  Activity,
  ChevronDown,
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
  LineChart,
  Line,
  FunnelChart,
  Funnel,
  LabelList,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import {
  formatCurrency,
  formatNumber,
  PIPELINE_STAGES,
  ACTIVE_PIPELINE_STAGES,
  PROJECT_TYPE_LABELS,
  SOURCE_LABELS,
} from "@/lib/utils";
import { MOCK_ANALYTICS, MOCK_USERS } from "@/lib/mock-data";

const COLORS = ["#2563eb", "#059669", "#7c3aed", "#d97706", "#dc2626", "#0891b2", "#c026d3", "#16a34a"];

const FUNNEL_DATA = ACTIVE_PIPELINE_STAGES.slice(0, 8).map((stage, idx) => ({
  name: PIPELINE_STAGES[stage].shortLabel,
  value: Math.max(2, 47 - idx * 5),
  fill: COLORS[idx % COLORS.length],
}));

const SOURCE_DATA = Object.entries(MOCK_ANALYTICS.leadsBySource)
  .map(([source, count]) => ({
    name: SOURCE_LABELS[source as keyof typeof SOURCE_LABELS],
    leads: count,
    revenue: count * (25000 + Math.random() * 15000),
  }))
  .sort((a, b) => b.leads - a.leads);

const PROJECT_DATA = Object.entries(MOCK_ANALYTICS.leadsByProjectType).map(([type, count]) => ({
  name: PROJECT_TYPE_LABELS[type as keyof typeof PROJECT_TYPE_LABELS],
  value: count,
  revenue: count * (30000 + Math.random() * 20000),
}));

const STAGE_DISTRIBUTION = ACTIVE_PIPELINE_STAGES.slice(0, 6).map((stage) => ({
  name: PIPELINE_STAGES[stage].shortLabel,
  count: MOCK_ANALYTICS.leadsByStage[stage] || 0,
  value: (MOCK_ANALYTICS.leadsByStage[stage] || 0) * 35000,
  color: PIPELINE_STAGES[stage].color,
}));

const TIME_PERIODS = ["7 days", "30 days", "90 days", "12 months", "All time"];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30 days");

  const KPI_CARDS = [
    {
      title: "Total Revenue",
      value: formatCurrency(MOCK_ANALYTICS.totalRevenue),
      change: "+18.4%",
      trend: "up",
      icon: DollarSign,
      color: "text-primary",
      bg: "bg-primary/10",
      sub: "vs. previous period",
    },
    {
      title: "Deals Won",
      value: MOCK_ANALYTICS.wonDeals.toString(),
      change: "+2 vs last month",
      trend: "up",
      icon: Target,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      sub: `${MOCK_ANALYTICS.lostDeals} lost this period`,
    },
    {
      title: "Win Rate",
      value: `${MOCK_ANALYTICS.conversionRate}%`,
      change: "+2.1%",
      trend: "up",
      icon: TrendingUp,
      color: "text-violet-600",
      bg: "bg-violet-50",
      sub: "Quote to close",
    },
    {
      title: "Avg. Deal Size",
      value: formatCurrency(MOCK_ANALYTICS.avgDealValue),
      change: "+$2,400",
      trend: "up",
      icon: BarChart3,
      color: "text-amber-600",
      bg: "bg-amber-50",
      sub: "Per closed deal",
    },
    {
      title: "Pipeline Value",
      value: formatCurrency(MOCK_ANALYTICS.pipelineValue),
      change: "+$45k",
      trend: "up",
      icon: Activity,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
      sub: "Active opportunities",
    },
    {
      title: "Sales Cycle",
      value: `${MOCK_ANALYTICS.avgSalesCycle} days`,
      change: "-3 days",
      trend: "up",
      icon: Clock,
      color: "text-rose-600",
      bg: "bg-rose-50",
      sub: "Lead to close avg",
    },
    {
      title: "New Leads",
      value: MOCK_ANALYTICS.newLeads.toString(),
      change: "+3 vs last month",
      trend: "up",
      icon: Users,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      sub: "This period",
    },
    {
      title: "Forecasted",
      value: formatCurrency(MOCK_ANALYTICS.pipelineValue * 0.34),
      change: "Based on win rate",
      trend: "neutral",
      icon: TrendingUp,
      color: "text-teal-600",
      bg: "bg-teal-50",
      sub: "Expected revenue",
    },
  ];

  const topbarActions = (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
        {period}
        <ChevronDown className="h-3.5 w-3.5" />
      </Button>
      <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5">
        Export Report
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Analytics"
        subtitle="Performance metrics and business intelligence"
        actions={topbarActions}
      />

      <div className="pt-14 p-5 space-y-5 animate-fade-in">
        {/* Period Selector */}
        <div className="flex gap-1">
          {TIME_PERIODS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                period === p
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {KPI_CARDS.slice(0, 4).map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.title}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.bg}`}>
                      <Icon className={`h-4.5 w-4.5 ${kpi.color}`} />
                    </div>
                    <span className={`text-xs font-medium flex items-center gap-0.5 ${
                      kpi.trend === "up" ? "text-emerald-600" : kpi.trend === "down" ? "text-red-500" : "text-muted-foreground"
                    }`}>
                      {kpi.trend === "up" && <TrendingUp className="h-3 w-3" />}
                      {kpi.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-foreground tabular-nums">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{kpi.title}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Revenue Chart + Funnel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Revenue & Deals Over Time</CardTitle>
              <CardDescription className="text-xs">Monthly closed revenue and deal count</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={MOCK_ANALYTICS.revenueByMonth} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", fontSize: "12px" }}
                    formatter={(value: unknown, name: unknown) => [
                      name === "revenue" ? formatCurrency(value as number) : (value as number),
                      name === "revenue" ? "Revenue" : "Deals",
                    ]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#revGrad)" dot={{ fill: "#2563eb", r: 3, strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stage Distribution */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Pipeline by Stage</CardTitle>
              <CardDescription className="text-xs">Current deal distribution</CardDescription>
            </CardHeader>
            <CardContent className="pb-4 space-y-2">
              {STAGE_DISTRIBUTION.map((stage) => (
                <div key={stage.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">{stage.name}</span>
                    <span className="text-xs font-semibold tabular-nums">{stage.count}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(stage.count / Math.max(...STAGE_DISTRIBUTION.map((s) => s.count))) * 100}%`,
                        background: stage.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Source & Project Type */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Revenue by Lead Source</CardTitle>
              <CardDescription className="text-xs">Top performing acquisition channels</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={SOURCE_DATA.slice(0, 6)} layout="vertical" margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={true} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", fontSize: "12px" }}
                    formatter={(value: unknown) => [formatCurrency(value as number), "Revenue"]}
                  />
                  <Bar dataKey="revenue" fill="#2563eb" radius={[0, 4, 4, 0]} maxBarSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Projects by Type</CardTitle>
              <CardDescription className="text-xs">Revenue distribution by category</CardDescription>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="flex gap-4 items-center">
                <ResponsiveContainer width="50%" height={160}>
                  <PieChart>
                    <Pie data={PROJECT_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                      {PROJECT_DATA.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-1.5">
                  {PROJECT_DATA.slice(0, 5).map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full shrink-0" style={{ background: COLORS[idx % COLORS.length] }} />
                      <span className="text-xs text-muted-foreground flex-1">{item.name}</span>
                      <span className="text-xs font-semibold tabular-nums">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Team Performance Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Team Performance</CardTitle>
            <CardDescription className="text-xs">Individual rep metrics for {period}</CardDescription>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {["Rep", "Leads", "Deals Won", "Revenue", "Win Rate", "Avg. Deal Size", "Pipeline"].map((h) => (
                      <th key={h} className="pb-2 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider first:pl-0 px-2">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Mike Davis", leads: 19, won: 14, revenue: 428500, winRate: 73.7, avgDeal: 30607, pipeline: 185000 },
                    { name: "Emily Thompson", leads: 15, won: 9, revenue: 248700, winRate: 60, avgDeal: 27633, pipeline: 142000 },
                    { name: "Sarah Johnson", leads: 8, won: 4, revenue: 198000, winRate: 50, avgDeal: 49500, pipeline: 235000 },
                  ].map((rep, i) => (
                    <tr key={rep.name} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-3 pl-0 px-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold w-4 text-center ${i === 0 ? "text-amber-500" : "text-muted-foreground"}`}>
                            {i + 1}
                          </span>
                          <UserAvatar name={rep.name} size="sm" />
                          <span className="text-sm font-medium text-foreground">{rep.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-sm text-foreground tabular-nums">{rep.leads}</td>
                      <td className="py-3 px-2 text-sm text-foreground tabular-nums">{rep.won}</td>
                      <td className="py-3 px-2 text-sm font-semibold text-foreground tabular-nums">{formatCurrency(rep.revenue)}</td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-16">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${rep.winRate}%` }} />
                          </div>
                          <span className="text-xs font-medium text-foreground tabular-nums">{rep.winRate}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-sm text-foreground tabular-nums">{formatCurrency(rep.avgDeal)}</td>
                      <td className="py-3 px-2 text-sm text-foreground tabular-nums">{formatCurrency(rep.pipeline)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Secondary KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {KPI_CARDS.slice(4).map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.title}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${kpi.bg}`}>
                      <Icon className={`h-4 w-4 ${kpi.color}`} />
                    </div>
                  </div>
                  <p className="text-xl font-bold text-foreground tabular-nums">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{kpi.title}</p>
                  <p className="text-[10px] text-emerald-600 mt-0.5 font-medium">{kpi.change}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
