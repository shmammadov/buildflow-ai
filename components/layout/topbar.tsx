"use client";

import React, { useState } from "react";
import { Bell, Search, Plus, ChevronDown, X, CheckCircle, Clock, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatRelativeDate } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CURRENT_USER } from "@/lib/mock-data";
import Link from "next/link";

const MOCK_NOTIFICATIONS = [
  {
    id: "n1",
    type: "task_due",
    title: "Task Due Soon",
    message: "Follow up with Walsh on quote approval — due tomorrow",
    time: new Date(Date.now() - 1000 * 60 * 30),
    isRead: false,
    icon: Clock,
    color: "text-amber-500",
  },
  {
    id: "n2",
    type: "stage_change",
    title: "Deal Moved",
    message: "Martinez Kitchen Remodel moved to Deposit Paid",
    time: new Date(Date.now() - 1000 * 60 * 90),
    isRead: false,
    icon: CheckCircle,
    color: "text-emerald-500",
  },
  {
    id: "n3",
    type: "lead_assigned",
    title: "New Lead Assigned",
    message: "Santos Kitchen Refresh was assigned to you",
    time: new Date(Date.now() - 1000 * 60 * 180),
    isRead: true,
    icon: UserPlus,
    color: "text-blue-500",
  },
];

interface TopbarProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  sidebarWidth?: string;
}

export function Topbar({ title, subtitle, actions, sidebarWidth = "15rem" }: TopbarProps) {
  const [showSearch, setShowSearch] = useState(false);
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.isRead).length;

  return (
    <header
      className="fixed top-0 right-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 backdrop-blur-sm px-4 transition-all duration-300"
      style={{ left: sidebarWidth }}
    >
      {/* Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <div>
            <h1 className="text-base font-semibold text-foreground truncate">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        )}
      </div>

      {/* Search */}
      <div className={`transition-all duration-200 ${showSearch ? "w-64" : "w-auto"}`}>
        {showSearch ? (
          <div className="relative">
            <Input
              leftIcon={<Search className="h-3.5 w-3.5" />}
              placeholder="Search leads, customers..."
              autoFocus
              className="h-8 text-xs pr-8"
            />
            <button
              onClick={() => setShowSearch(false)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setShowSearch(true)}
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Notifications */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" className="relative" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <div className="flex items-center justify-between px-2 py-2">
            <span className="text-sm font-semibold">Notifications</span>
            <button className="text-xs text-primary hover:underline">Mark all read</button>
          </div>
          <DropdownMenuSeparator />
          <div className="max-h-80 overflow-y-auto">
            {MOCK_NOTIFICATIONS.map((n) => {
              const Icon = n.icon;
              return (
                <div
                  key={n.id}
                  className={`flex gap-3 px-3 py-2.5 hover:bg-muted cursor-pointer transition-colors ${
                    !n.isRead ? "bg-primary/5" : ""
                  }`}
                >
                  <div className={`mt-0.5 shrink-0 ${n.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground">{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">{formatRelativeDate(n.time)}</p>
                  </div>
                  {!n.isRead && (
                    <div className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
          <DropdownMenuSeparator />
          <div className="p-2">
            <Button variant="ghost" size="sm" className="w-full text-xs">
              View all notifications
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Actions */}
      {actions}

      {/* New Lead CTA */}
      <Button size="sm" className="hidden md:flex gap-1.5 h-8 text-xs" asChild>
        <Link href="/leads?new=true">
          <Plus className="h-3.5 w-3.5" />
          Add Lead
        </Link>
      </Button>
    </header>
  );
}
