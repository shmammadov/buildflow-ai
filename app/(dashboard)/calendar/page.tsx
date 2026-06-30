"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  User,
  Calendar,
  Ruler,
  Hammer,
  Package,
  Video,
  Phone,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import { formatDate, cn } from "@/lib/utils";
import { MOCK_EVENTS } from "@/lib/mock-data";
import type { CalendarEvent } from "@/types";

const EVENT_TYPE_ICONS: Record<string, React.ElementType> = {
  measurement: Ruler,
  installation: Hammer,
  delivery: Package,
  design_review: Video,
  meeting: User,
  call: Phone,
  other: Calendar,
};

const EVENT_TYPE_LABELS: Record<string, string> = {
  measurement: "Measurement",
  installation: "Installation",
  delivery: "Delivery",
  design_review: "Design Review",
  meeting: "Meeting",
  call: "Call",
  other: "Event",
};

type CalendarView = "month" | "week" | "agenda";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const allDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const getEventsForDay = (day: Date) =>
    MOCK_EVENTS.filter((e) => isSameDay(new Date(e.startDate), day));

  const selectedEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  const topbarActions = (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-lg border border-border p-0.5">
        {(["month", "week", "agenda"] as CalendarView[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
              view === v
                ? "bg-background text-foreground shadow-card"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {v}
          </button>
        ))}
      </div>
      <Button size="sm" className="gap-1.5 h-8 text-xs">
        <Plus className="h-3.5 w-3.5" /> New Event
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Calendar"
        subtitle="Measurements, installations, and appointments"
        actions={topbarActions}
      />

      <div className="pt-14 flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 border-r border-border overflow-y-auto p-4 flex flex-col gap-4 shrink-0">
          {/* Mini Calendar Nav */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-foreground">
                {format(currentDate, "MMMM yyyy")}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setCurrentDate((d) => subMonths(d, 1))}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setCurrentDate((d) => addMonths(d, 1))}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0.5">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="text-center text-[10px] font-medium text-muted-foreground py-1">
                  {d}
                </div>
              ))}
              {allDays.map((day) => {
                const events = getEventsForDay(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isTodayDate = isToday(day);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "relative flex h-7 w-full items-center justify-center rounded-full text-xs transition-colors",
                      !isCurrentMonth && "opacity-30",
                      isSelected && "bg-primary text-white",
                      !isSelected && isTodayDate && "font-bold text-primary ring-1 ring-primary",
                      !isSelected && !isTodayDate && "hover:bg-muted text-foreground"
                    )}
                  >
                    {format(day, "d")}
                    {events.length > 0 && !isSelected && (
                      <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary opacity-60" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Events for selected date */}
          {selectedDate && (
            <div>
              <h3 className="text-xs font-semibold text-foreground mb-2">
                {isToday(selectedDate) ? "Today" : format(selectedDate, "EEEE, MMM d")}
              </h3>
              {selectedEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-20 text-center">
                  <Calendar className="h-6 w-6 text-muted-foreground/30 mb-1.5" />
                  <p className="text-xs text-muted-foreground">No events this day</p>
                  <button className="mt-1 text-[10px] text-primary hover:underline">+ Add event</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedEvents.map((event) => (
                    <EventCard key={event.id} event={event} compact />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Event Type Legend */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Event Types</h3>
            <div className="space-y-1.5">
              {[
                { type: "measurement", color: "#7c3aed" },
                { type: "installation", color: "#ea580c" },
                { type: "delivery", color: "#0891b2" },
                { type: "design_review", color: "#c026d3" },
                { type: "meeting", color: "#64748b" },
                { type: "call", color: "#059669" },
              ].map((item) => (
                <div key={item.type} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} />
                  <span className="text-xs text-muted-foreground">
                    {EVENT_TYPE_LABELS[item.type]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 overflow-y-auto">
          {/* Month View */}
          {view === "month" && (
            <div className="p-4 h-full flex flex-col">
              {/* Month Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentDate((d) => subMonths(d, 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <h2 className="text-base font-semibold text-foreground">
                    {format(currentDate, "MMMM yyyy")}
                  </h2>
                  <button
                    onClick={() => setCurrentDate((d) => addMonths(d, 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  Today
                </button>
              </div>

              {/* Day Labels */}
              <div className="grid grid-cols-7 gap-px mb-px">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="pb-2 text-center text-xs font-semibold text-muted-foreground">
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 grid-rows-6 gap-px flex-1 bg-border rounded-xl overflow-hidden">
                {allDays.map((day) => {
                  const dayEvents = getEventsForDay(day);
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const isTodayDate = isToday(day);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);

                  return (
                    <div
                      key={day.toISOString()}
                      onClick={() => setSelectedDate(day)}
                      className={cn(
                        "bg-background p-1.5 cursor-pointer transition-colors hover:bg-muted/50 min-h-20",
                        !isCurrentMonth && "bg-muted/30",
                        isSelected && "bg-primary/5 ring-1 ring-inset ring-primary/20"
                      )}
                    >
                      <div className={cn(
                        "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                        isTodayDate && "bg-primary text-white",
                        !isTodayDate && isCurrentMonth && "text-foreground",
                        !isCurrentMonth && "text-muted-foreground/50"
                      )}>
                        {format(day, "d")}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((event) => {
                          const Icon = EVENT_TYPE_ICONS[event.type] || Calendar;
                          return (
                            <div
                              key={event.id}
                              className="flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-medium text-white truncate"
                              style={{ background: event.color || "#2563eb" }}
                              title={event.title}
                            >
                              <Icon className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{event.title}</span>
                            </div>
                          );
                        })}
                        {dayEvents.length > 3 && (
                          <div className="text-[9px] text-muted-foreground pl-1">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Agenda View */}
          {view === "agenda" && (
            <div className="p-5 space-y-6">
              {MOCK_EVENTS.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Calendar className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <p className="text-sm text-muted-foreground">No upcoming events</p>
                </div>
              ) : (
                MOCK_EVENTS.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EventCard({ event, compact = false }: { event: CalendarEvent; compact?: boolean }) {
  const Icon = EVENT_TYPE_ICONS[event.type] || Calendar;

  if (compact) {
    return (
      <div className="flex gap-2.5 group cursor-pointer">
        <div
          className="w-0.5 rounded-full self-stretch"
          style={{ background: event.color || "#2563eb" }}
        />
        <div className="flex-1 min-w-0 py-1">
          <p className="text-xs font-medium text-foreground truncate">{event.title}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {format(new Date(event.startDate), "h:mm a")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Card hover className="overflow-hidden">
      <CardContent className="p-0">
        <div
          className="h-1 w-full"
          style={{ background: event.color || "#2563eb" }}
        />
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white shrink-0"
                style={{ background: event.color || "#2563eb" }}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{event.title}</p>
                <Badge variant="muted" size="sm" className="text-[10px] mt-0.5 capitalize">
                  {EVENT_TYPE_LABELS[event.type]}
                </Badge>
              </div>
            </div>
            <Badge variant="outline" size="sm" className="text-[10px] shrink-0">
              {format(new Date(event.startDate), "MMM d")}
            </Badge>
          </div>

          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {format(new Date(event.startDate), "h:mm a")} –{" "}
                {format(new Date(event.endDate), "h:mm a")}
              </span>
            </div>
            {event.location && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span>{event.location}</span>
              </div>
            )}
            {event.user && (
              <div className="flex items-center gap-2">
                <UserAvatar name={event.user.name} size="xs" />
                <span className="text-xs text-muted-foreground">{event.user.name}</span>
              </div>
            )}
          </div>

          {event.lead && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-[10px] text-muted-foreground">Related Lead</p>
              <p className="text-xs font-medium text-foreground mt-0.5">{event.lead?.title || "—"}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
