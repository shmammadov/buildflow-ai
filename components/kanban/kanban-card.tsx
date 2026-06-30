"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  DollarSign,
  MapPin,
  Sparkles,
  Phone,
  Mail,
  MoreHorizontal,
  Calendar,
  User,
  Flame,
  TrendingUp,
} from "lucide-react";
import type { Lead } from "@/types";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
  formatDate,
  getAiScoreColor,
  getAiScoreLabel,
  PROJECT_TYPE_LABELS,
  PRIORITY_CONFIG,
} from "@/lib/utils";

interface KanbanCardProps {
  lead: Lead;
  isDragging?: boolean;
  onStageChange?: (leadId: string, newStage: string) => void;
}

export function KanbanCard({ lead, isDragging, onStageChange }: KanbanCardProps) {
  const aiScore = lead.aiScore || 0;
  const scoreInfo = getAiScoreLabel(aiScore);
  const priorityConfig = PRIORITY_CONFIG[lead.priority];

  const daysSinceLastActivity = lead.lastActivityAt
    ? Math.floor((Date.now() - new Date(lead.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const isStale = daysSinceLastActivity !== null && daysSinceLastActivity >= 5;
  const isDueSoon = lead.nextFollowUpAt && new Date(lead.nextFollowUpAt) <= new Date(Date.now() + 1000 * 60 * 60 * 24);

  return (
    <div
      className={`
        group relative rounded-xl border bg-card p-3.5 cursor-grab active:cursor-grabbing
        transition-all duration-150 select-none
        ${isDragging
          ? "shadow-soft-xl rotate-1 scale-105 border-primary/30"
          : "shadow-card hover:shadow-card-hover hover:-translate-y-0.5 border-border"
        }
        ${isStale ? "border-l-2 border-l-amber-400" : ""}
      `}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex-1 min-w-0">
          <Link
            href={`/leads/${lead.id}`}
            className="text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 leading-tight"
            onClick={(e) => e.stopPropagation()}
          >
            {lead.title}
          </Link>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {lead.customer?.firstName} {lead.customer?.lastName}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 shrink-0 -mt-0.5 -mr-1"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem asChild>
              <Link href={`/leads/${lead.id}`}>View Details</Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Phone className="h-3.5 w-3.5" /> Log Call
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail className="h-3.5 w-3.5" /> Send Email
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Follow-up
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Calendar className="h-3.5 w-3.5" /> Schedule Appointment
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive>Mark as Lost</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Tags Row */}
      <div className="flex flex-wrap gap-1 mb-2.5">
        <Badge variant="muted" size="sm" className="text-[10px] px-1.5 py-0 h-4">
          {PROJECT_TYPE_LABELS[lead.projectType]}
        </Badge>
        {lead.priority === "urgent" && (
          <Badge variant="destructive" size="sm" className="text-[10px] px-1.5 py-0 h-4">
            Urgent
          </Badge>
        )}
        {isStale && (
          <Badge variant="warning" size="sm" className="text-[10px] px-1.5 py-0 h-4">
            Stale
          </Badge>
        )}
      </div>

      {/* Value & AI Score */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1">
          <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm font-bold text-foreground tabular-nums">
            {formatCurrency(lead.estimatedValue || 0)}
          </span>
        </div>
        {lead.aiScore !== undefined && (
          <div
            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
            style={{ background: getAiScoreColor(aiScore) }}
            aria-label={`AI Score: ${aiScore} - ${scoreInfo.label}`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            {aiScore}
          </div>
        )}
      </div>

      {/* Probability Bar */}
      {lead.probability !== undefined && (
        <div className="mb-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-muted-foreground">Win probability</span>
            <span className="text-[10px] font-semibold text-foreground">{lead.probability}%</span>
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${lead.probability}%`,
                background: lead.probability >= 70
                  ? "#059669"
                  : lead.probability >= 40
                  ? "#d97706"
                  : "#64748b",
              }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border/60">
        <div className="flex items-center gap-1.5">
          {lead.assignedTo ? (
            <UserAvatar name={lead.assignedTo.name} size="xs" title={lead.assignedTo.name} />
          ) : (
            <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center">
              <User className="h-2.5 w-2.5 text-muted-foreground" />
            </div>
          )}
          {lead.address?.city && (
            <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <MapPin className="h-2.5 w-2.5" />
              <span>{lead.address.city}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
          {isDueSoon && (
            <Flame className="h-3 w-3 text-red-500" aria-label="Follow-up due soon" />
          )}
          <Clock className="h-2.5 w-2.5" />
          <span>
            {lead.lastActivityAt
              ? formatRelativeDate(lead.lastActivityAt)
              : formatRelativeDate(lead.createdAt)}
          </span>
        </div>
      </div>

      {/* Next Follow-up indicator */}
      {isDueSoon && lead.nextFollowUpAt && (
        <div className="absolute -top-px left-0 right-0 h-0.5 bg-gradient-to-r from-red-400 to-amber-400 rounded-t-xl" />
      )}
    </div>
  );
}
