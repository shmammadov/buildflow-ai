"use client";

import React from "react";
import {
  Plus,
  Mail,
  Phone,
  MoreHorizontal,
  Star,
  TrendingUp,
  Target,
  DollarSign,
  Shield,
  Pencil,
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
import { formatCurrency, ROLE_LABELS } from "@/lib/utils";
import { MOCK_USERS, MOCK_ANALYTICS } from "@/lib/mock-data";

const PERFORMER_DATA = MOCK_ANALYTICS.topPerformers;

export default function TeamPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Team"
        subtitle={`${MOCK_USERS.length} members in your workspace`}
        actions={
          <Button size="sm" className="gap-1.5 h-8 text-xs">
            <Plus className="h-3.5 w-3.5" /> Invite Member
          </Button>
        }
      />

      <div className="pt-14 p-5 space-y-5 animate-fade-in">
        {/* Team Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Members", value: MOCK_USERS.length.toString(), icon: "👥" },
            { label: "Active This Week", value: "4", icon: "⚡" },
            { label: "Deals This Month", value: "31", icon: "🏆" },
            { label: "Team Revenue", value: "$284.5k", icon: "💰" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="text-xl mb-2">{stat.icon}</div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Team Members */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MOCK_USERS.map((user, i) => {
            const performer = PERFORMER_DATA.find((p) => p.userId === user.id);
            const isTopPerformer = i === 0;

            return (
              <Card key={user.id} hover className="group relative">
                {isTopPerformer && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 shadow-soft">
                      <Star className="h-3.5 w-3.5 text-white fill-white" />
                    </div>
                  </div>
                )}
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <UserAvatar name={user.name} size="lg" />
                        <div className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${
                          user.isActive ? "bg-emerald-400" : "bg-slate-300"
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.title}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem>
                          <Pencil className="h-3.5 w-3.5" /> Edit Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Shield className="h-3.5 w-3.5" /> Change Role
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem destructive>Remove Member</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    <Badge
                      variant="outline"
                      size="sm"
                      className="text-[10px] capitalize"
                    >
                      {ROLE_LABELS[user.role]}
                    </Badge>
                    {isTopPerformer && (
                      <Badge variant="warning" size="sm" className="text-[10px]">
                        Top Performer
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1.5 mb-4">
                    {user.email && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </div>
                    )}
                    {user.phone && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3 shrink-0" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                  </div>

                  {performer && (
                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/60">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Revenue</p>
                        <p className="text-sm font-bold text-foreground tabular-nums">
                          {formatCurrency(performer.revenue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Deals Won</p>
                        <p className="text-sm font-bold text-foreground tabular-nums">
                          {performer.deals}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
