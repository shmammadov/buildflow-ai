"use client";

import React from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus, MoreHorizontal } from "lucide-react";
import type { Lead, PipelineStage } from "@/types";
import { KanbanCard } from "./kanban-card";
import { Button } from "@/components/ui/button";
import { formatCurrency, PIPELINE_STAGES } from "@/lib/utils";

interface KanbanColumnProps {
  stage: PipelineStage;
  leads: Lead[];
  totalValue: number;
  onAddLead?: (stage: PipelineStage) => void;
}

export function KanbanColumn({ stage, leads, totalValue, onAddLead }: KanbanColumnProps) {
  const stageInfo = PIPELINE_STAGES[stage];

  return (
    <div className="flex flex-col w-72 min-w-72 rounded-xl bg-muted/50 border border-border/60">
      {/* Column Header */}
      <div className="flex items-start justify-between p-3 pb-2 shrink-0">
        <div className="flex items-center gap-2">
          <div
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ background: stageInfo.color }}
          />
          <div>
            <h3 className="text-xs font-semibold text-foreground leading-none">{stageInfo.label}</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-muted-foreground">{leads.length} lead{leads.length !== 1 ? "s" : ""}</span>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                {formatCurrency(totalValue)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-6 w-6 opacity-0 group-hover:opacity-100"
            onClick={() => onAddLead?.(stage)}
            aria-label={`Add lead to ${stageInfo.label}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={stage}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 px-2 pb-2 space-y-2 overflow-y-auto scrollbar-none min-h-24 rounded-b-xl transition-colors duration-150
              ${snapshot.isDraggingOver ? "bg-primary/5" : ""}
            `}
            style={{ maxHeight: "calc(100vh - 200px)" }}
          >
            {leads.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center h-20 text-center">
                <p className="text-xs text-muted-foreground/60">No leads here</p>
                <button
                  onClick={() => onAddLead?.(stage)}
                  className="mt-1 text-[10px] text-primary hover:underline"
                >
                  + Add one
                </button>
              </div>
            )}

            {leads.map((lead, index) => (
              <Draggable key={lead.id} draggableId={lead.id} index={index}>
                {(dragProvided, dragSnapshot) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    {...dragProvided.dragHandleProps}
                    style={dragProvided.draggableProps.style as React.CSSProperties}
                  >
                    <KanbanCard
                      lead={lead}
                      isDragging={dragSnapshot.isDragging}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            {/* Drop zone indicator */}
            {snapshot.isDraggingOver && leads.length === 0 && (
              <div className="flex items-center justify-center h-16 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5">
                <p className="text-xs text-primary">Drop here</p>
              </div>
            )}
          </div>
        )}
      </Droppable>

      {/* Column Footer */}
      <div className="p-2 pt-0 shrink-0">
        <button
          onClick={() => onAddLead?.(stage)}
          className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-background transition-colors border border-dashed border-border/60 hover:border-border"
        >
          <Plus className="h-3.5 w-3.5" />
          Add lead
        </button>
      </div>
    </div>
  );
}
