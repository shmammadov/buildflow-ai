"use client";

import React, { useState } from "react";
import {
  Plus,
  CheckSquare,
  Calendar,
  User,
  Flag,
  Filter,
  MoreHorizontal,
  Check,
  Circle,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate, formatRelativeDate, PRIORITY_CONFIG, cn } from "@/lib/utils";
import { MOCK_TASKS, MOCK_USERS } from "@/lib/mock-data";
import type { Task, TaskPriority, TaskStatus } from "@/types";

const STATUS_GROUPS: { status: TaskStatus; label: string; color: string }[] = [
  { status: "todo", label: "To Do", color: "text-slate-600" },
  { status: "in_progress", label: "In Progress", color: "text-blue-600" },
  { status: "done", label: "Completed", color: "text-emerald-600" },
];

const PRIORITY_FILTERS: (TaskPriority | "all")[] = ["all", "urgent", "high", "medium", "low"];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [viewMode, setViewMode] = useState<"grouped" | "flat">("grouped");

  const filtered = tasks.filter((t) => {
    const matchSearch =
      !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchPriority = priorityFilter === "all" || t.priority === priorityFilter;
    return matchSearch && matchPriority;
  });

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "done" ? "todo" : "done",
              completedAt: t.status === "done" ? undefined : new Date(),
            }
          : t
      )
    );
  };

  const topbarActions = (
    <Button size="sm" className="gap-1.5 h-8 text-xs">
      <Plus className="h-3.5 w-3.5" /> New Task
    </Button>
  );

  const todoCount = filtered.filter((t) => t.status === "todo").length;
  const inProgressCount = filtered.filter((t) => t.status === "in_progress").length;
  const doneCount = filtered.filter((t) => t.status === "done").length;

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Tasks"
        subtitle={`${todoCount} open · ${inProgressCount} in progress · ${doneCount} completed`}
        actions={topbarActions}
      />

      <div className="pt-14 flex flex-col min-h-screen">
        {/* Filter Bar */}
        <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-5 py-2.5">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            <div className="flex items-center gap-1">
              {PRIORITY_FILTERS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    priorityFilter === p
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {p === "urgent" && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                  {p}
                </button>
              ))}
            </div>

            <Button variant="ghost" size="sm" className="ml-auto h-8 text-xs gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Suggest Tasks
            </Button>
          </div>
        </div>

        {/* Tasks Content */}
        <div className="flex-1 p-5 space-y-6">
          {STATUS_GROUPS.map(({ status, label, color }) => {
            const groupTasks = filtered.filter((t) => t.status === status);
            if (groupTasks.length === 0 && status === "done") return null;

            return (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className={`text-sm font-semibold ${color}`}>{label}</h2>
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground px-1.5">
                    {groupTasks.length}
                  </span>
                  <div className="flex-1 h-px bg-border" />
                  <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                    <Plus className="h-3 w-3" /> Add task
                  </button>
                </div>

                <div className="space-y-2">
                  {groupTasks.length === 0 ? (
                    <div className="flex items-center justify-center h-16 rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                      No {label.toLowerCase()} tasks
                    </div>
                  ) : (
                    groupTasks.map((task) => (
                      <TaskRow key={task.id} task={task} onToggle={toggleTask} />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: (id: string) => void }) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const isDone = task.status === "done";
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "done";

  return (
    <Card className={cn("group transition-all", isDone && "opacity-60")}>
      <CardContent className="p-0">
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Checkbox */}
          <button
            onClick={() => onToggle(task.id)}
            className={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all",
              isDone
                ? "bg-primary border-primary"
                : "border-border hover:border-primary hover:bg-primary/5"
            )}
            aria-label={isDone ? "Mark incomplete" : "Mark complete"}
          >
            {isDone && <Check className="h-3 w-3 text-white" />}
          </button>

          {/* Priority dot */}
          <div
            className="h-2 w-2 rounded-full shrink-0"
            style={{ background: priorityConfig.color }}
            title={`Priority: ${task.priority}`}
          />

          {/* Task Title */}
          <div className="flex-1 min-w-0">
            <p className={cn(
              "text-sm font-medium truncate",
              isDone ? "line-through text-muted-foreground" : "text-foreground"
            )}>
              {task.title}
            </p>
            {task.description && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">{task.description}</p>
            )}
          </div>

          {/* Lead Link */}
          {task.lead && (
            <Badge variant="muted" size="sm" className="text-[10px] hidden md:flex shrink-0">
              {task.lead.customer?.firstName} {task.lead.customer?.lastName}
            </Badge>
          )}

          {/* Priority Badge */}
          <Badge
            variant={task.priority === "urgent" ? "destructive" : "muted"}
            size="sm"
            className="text-[10px] capitalize hidden sm:flex shrink-0"
          >
            {task.priority}
          </Badge>

          {/* Due Date */}
          {task.dueDate && (
            <div className={cn(
              "flex items-center gap-1 shrink-0",
              isOverdue ? "text-destructive" : "text-muted-foreground"
            )}>
              <Calendar className="h-3 w-3" />
              <span className="text-[10px] font-medium">
                {formatDate(task.dueDate, "MMM d")}
              </span>
            </div>
          )}

          {/* Assignee */}
          {task.assignedTo && (
            <UserAvatar name={task.assignedTo.name} size="xs" title={task.assignedTo.name} />
          )}

          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>
                <Calendar className="h-3.5 w-3.5" /> Set Due Date
              </DropdownMenuItem>
              <DropdownMenuItem>
                <User className="h-3.5 w-3.5" /> Assign To
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Flag className="h-3.5 w-3.5" /> Change Priority
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive>Delete Task</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
