"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  MoreHorizontal,
  Sparkles,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  TrendingUp,
  User,
  ChevronRight,
  SlidersHorizontal,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Topbar } from "@/components/layout/topbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  formatCurrency,
  formatRelativeDate,
  PIPELINE_STAGES,
  PROJECT_TYPE_LABELS,
  getAiScoreColor,
  getAiScoreLabel,
  PRIORITY_CONFIG,
} from "@/lib/utils";
import { MOCK_LEADS } from "@/lib/mock-data";
import type { Lead, PipelineStage } from "@/types";

const STAGE_FILTERS: { label: string; value: PipelineStage | "all" }[] = [
  { label: "All Leads", value: "all" },
  { label: "New", value: "new_lead" },
  { label: "In Contact", value: "initial_contact" },
  { label: "Measure", value: "measure_scheduled" },
  { label: "Design", value: "design_review" },
  { label: "Quoted", value: "quote_sent" },
  { label: "Deposit", value: "deposit_paid" },
  { label: "Installing", value: "install_scheduled" },
  { label: "Complete", value: "project_complete" },
];

export default function LeadsPage() {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<PipelineStage | "all">("all");

  const filtered = MOCK_LEADS.filter((lead) => {
    const matchesSearch =
      !search ||
      lead.title.toLowerCase().includes(search.toLowerCase()) ||
      `${lead.customer?.firstName} ${lead.customer?.lastName}`.toLowerCase().includes(search.toLowerCase());

    const matchesStage = stageFilter === "all" || lead.stage === stageFilter;

    return matchesSearch && matchesStage;
  });

  const topbarActions = (
    <Button size="sm" className="gap-1.5 h-8 text-xs">
      <Plus className="h-3.5 w-3.5" />
      New Lead
    </Button>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Leads"
        subtitle={`${filtered.length} leads · manage your sales opportunities`}
        actions={topbarActions}
      />

      <div className="pt-14 flex flex-col min-h-screen">
        {/* Filters Bar */}
        <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-5 py-2.5">
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads, customers..."
                className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            {/* Stage Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {STAGE_FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setStageFilter(f.value)}
                  className={`flex items-center gap-1 shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    stageFilter === f.value
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {f.label}
                  <span className={`text-[10px] ${stageFilter === f.value ? "opacity-70" : "opacity-50"}`}>
                    {f.value === "all"
                      ? MOCK_LEADS.length
                      : MOCK_LEADS.filter((l) => l.stage === f.value).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-xs gap-1.5 h-8">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filter
              </Button>
              <Button variant="ghost" size="sm" className="text-xs gap-1.5 h-8">
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Lead List */}
        <div className="flex-1 px-5 py-4 space-y-2">
          {filtered.map((lead) => (
            <LeadRow key={lead.id} lead={lead} />
          ))}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <User className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-foreground">No leads found</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting your search or filters
              </p>
              <Button size="sm" className="mt-4 gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Add First Lead
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LeadRow({ lead }: { lead: Lead }) {
  const stageInfo = PIPELINE_STAGES[lead.stage];
  const aiScore = lead.aiScore || 0;
  const scoreInfo = getAiScoreLabel(aiScore);

  return (
    <Link href={`/leads/${lead.id}`}>
      <Card hover className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex items-center gap-4 px-4 py-3">
            {/* Priority indicator */}
            <div className={`h-8 w-1 rounded-full shrink-0 ${
              lead.priority === "urgent" ? "bg-red-500" :
              lead.priority === "high" ? "bg-amber-500" :
              lead.priority === "medium" ? "bg-blue-400" : "bg-slate-300"
            }`} />

            {/* Lead Info */}
            <div className="flex-1 min-w-0 grid grid-cols-12 gap-3 items-center">
              {/* Name & Customer */}
              <div className="col-span-4 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{lead.title}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-xs text-muted-foreground truncate">
                    {lead.customer?.firstName} {lead.customer?.lastName}
                  </p>
                  {lead.customer?.address?.city && (
                    <span className="text-xs text-muted-foreground/60">· {lead.customer.address.city}</span>
                  )}
                </div>
              </div>

              {/* Stage */}
              <div className="col-span-2">
                <Badge
                  className={`text-[10px] px-2 py-0.5 ${stageInfo.bgColor} ${stageInfo.textColor} border ${stageInfo.borderColor}`}
                  variant="outline"
                >
                  {stageInfo.label}
                </Badge>
              </div>

              {/* Project Type */}
              <div className="col-span-1 hidden md:block">
                <Badge variant="muted" size="sm" className="text-[10px]">
                  {PROJECT_TYPE_LABELS[lead.projectType]}
                </Badge>
              </div>

              {/* Value */}
              <div className="col-span-2 text-right">
                <p className="text-sm font-bold text-foreground tabular-nums">
                  {formatCurrency(lead.estimatedValue || 0)}
                </p>
                {lead.probability !== undefined && (
                  <p className="text-[10px] text-muted-foreground">{lead.probability}% likely</p>
                )}
              </div>

              {/* AI Score */}
              <div className="col-span-1 flex justify-center">
                {lead.aiScore !== undefined && (
                  <div className="flex flex-col items-center">
                    <div
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ background: getAiScoreColor(aiScore) }}
                    >
                      {aiScore}
                    </div>
                    <span className={`text-[9px] font-medium ${scoreInfo.color}`}>{scoreInfo.label}</span>
                  </div>
                )}
              </div>

              {/* Assigned To */}
              <div className="col-span-1 flex justify-center">
                {lead.assignedTo ? (
                  <UserAvatar name={lead.assignedTo.name} size="sm" title={lead.assignedTo.name} />
                ) : (
                  <div className="h-7 w-7 rounded-full bg-muted" />
                )}
              </div>

              {/* Last Activity */}
              <div className="col-span-1 text-right hidden lg:block">
                <p className="text-[10px] text-muted-foreground">
                  {lead.lastActivityAt ? formatRelativeDate(lead.lastActivityAt) : "—"}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.preventDefault()}>
              <Button variant="ghost" size="icon-sm" className="h-7 w-7 text-muted-foreground hover:text-primary">
                <Phone className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon-sm" className="h-7 w-7 text-muted-foreground hover:text-primary">
                <Mail className="h-3.5 w-3.5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" className="h-7 w-7">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem>
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Follow-up
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Calendar className="h-3.5 w-3.5" /> Schedule
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive>Mark Lost</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
