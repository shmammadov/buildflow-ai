"use client";

import React, { useState, useCallback } from "react";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import {
  Filter,
  SlidersHorizontal,
  LayoutList,
  Kanban,
  Download,
  Plus,
  Search,
  X,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import type { Lead, PipelineStage } from "@/types";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Topbar } from "@/components/layout/topbar";
import { formatCurrency, ACTIVE_PIPELINE_STAGES, PIPELINE_STAGES } from "@/lib/utils";
import { MOCK_LEADS } from "@/lib/mock-data";

function groupLeadsByStage(leads: Lead[]) {
  const grouped: Record<string, Lead[]> = {};
  ACTIVE_PIPELINE_STAGES.forEach((stage) => {
    grouped[stage] = leads.filter((l) => l.stage === stage);
  });
  return grouped;
}

export default function PipelinePage() {
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS.filter((l) => l.stage !== "lost" && l.stage !== "on_hold"));
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const filteredLeads = leads.filter((lead) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      lead.title.toLowerCase().includes(q) ||
      lead.customer?.firstName.toLowerCase().includes(q) ||
      lead.customer?.lastName.toLowerCase().includes(q) ||
      lead.customer?.email?.toLowerCase().includes(q)
    );
  });

  const grouped = groupLeadsByStage(filteredLeads);

  const totalPipelineValue = filteredLeads.reduce((sum, l) => sum + (l.estimatedValue || 0), 0);
  const activeCount = filteredLeads.length;

  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { destination, source, draggableId } = result;
      if (!destination) return;
      if (destination.droppableId === source.droppableId && destination.index === source.index) return;

      const newStage = destination.droppableId as PipelineStage;
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === draggableId
            ? { ...lead, stage: newStage, stageUpdatedAt: new Date() }
            : lead
        )
      );
    },
    []
  );

  const topbarActions = (
    <div className="flex items-center gap-2">
      <div className="hidden md:flex items-center gap-1 rounded-lg border border-border p-0.5">
        <button
          onClick={() => setViewMode("kanban")}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            viewMode === "kanban" ? "bg-background text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Kanban className="h-3.5 w-3.5" /> Kanban
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            viewMode === "list" ? "bg-background text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <LayoutList className="h-3.5 w-3.5" /> List
        </button>
      </div>
      <Button variant="ghost" size="sm" className="text-xs gap-1.5 h-8">
        <Download className="h-3.5 w-3.5" /> Export
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Topbar
        title="Pipeline"
        subtitle={`${activeCount} active leads · ${formatCurrency(totalPipelineValue)} total value`}
        actions={topbarActions}
      />

      {/* Pipeline Stats Bar */}
      <div className="mt-14 px-5 pt-4 pb-3 border-b border-border bg-background">
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-none pb-1">
          {/* Summary Pills */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1">
              <DollarSign className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary tabular-nums">
                {formatCurrency(totalPipelineValue)}
              </span>
              <span className="text-[10px] text-primary/70">pipeline</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-muted border border-border px-3 py-1">
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground tabular-nums">{activeCount}</span>
              <span className="text-[10px] text-muted-foreground">leads</span>
            </div>
          </div>

          {/* Stage summary mini-pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {ACTIVE_PIPELINE_STAGES.slice(0, 8).map((stage) => {
              const count = grouped[stage]?.length || 0;
              if (count === 0) return null;
              const info = PIPELINE_STAGES[stage];
              return (
                <div
                  key={stage}
                  className={`flex items-center gap-1 rounded-full border px-2 py-0.5 shrink-0 ${info.bgColor} ${info.borderColor}`}
                >
                  <span className={`text-[10px] font-medium ${info.textColor}`}>{info.shortLabel}</span>
                  <span className={`text-[10px] font-bold ${info.textColor} opacity-80`}>{count}</span>
                </div>
              );
            })}
          </div>

          {/* Search */}
          <div className="ml-auto shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter leads..."
                className="h-7 rounded-lg border border-border bg-background pl-8 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-ring w-44"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-3 h-full" style={{ minWidth: "max-content" }}>
            {ACTIVE_PIPELINE_STAGES.map((stage) => (
              <div key={stage} className="group">
                <KanbanColumn
                  stage={stage}
                  leads={grouped[stage] || []}
                  totalValue={(grouped[stage] || []).reduce((sum, l) => sum + (l.estimatedValue || 0), 0)}
                  onAddLead={(s) => console.log("Add to", s)}
                />
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
