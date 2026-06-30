"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  ChevronRight,
  Filter,
  Download,
  Star,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency, formatDate, SOURCE_LABELS, cn } from "@/lib/utils";
import { MOCK_CUSTOMERS } from "@/lib/mock-data";
import type { Customer } from "@/types";

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "value" | "recent">("recent");

  const filtered = MOCK_CUSTOMERS
    .filter((c) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.includes(q) ||
        c.address?.city?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "value") return b.totalValue - a.totalValue;
      if (sortBy === "name") return a.firstName.localeCompare(b.firstName);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  const totalRevenue = MOCK_CUSTOMERS.reduce((sum, c) => sum + c.totalValue, 0);
  const avgValue = totalRevenue / MOCK_CUSTOMERS.length;

  const topbarActions = (
    <Button size="sm" className="gap-1.5 h-8 text-xs">
      <Plus className="h-3.5 w-3.5" /> Add Customer
    </Button>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Customers"
        subtitle={`${MOCK_CUSTOMERS.length} customers · ${formatCurrency(totalRevenue)} lifetime revenue`}
        actions={topbarActions}
      />

      <div className="pt-14 flex flex-col min-h-screen">
        {/* Stats Strip */}
        <div className="px-5 py-3 border-b border-border bg-muted/30">
          <div className="flex gap-6">
            {[
              { label: "Total Customers", value: MOCK_CUSTOMERS.length.toString() },
              { label: "Lifetime Revenue", value: formatCurrency(totalRevenue) },
              { label: "Avg. Customer Value", value: formatCurrency(avgValue) },
              { label: "Repeat Customers", value: MOCK_CUSTOMERS.filter((c) => c.totalProjects > 1).length.toString() },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <span className="text-sm font-bold text-foreground tabular-nums">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-5 py-2.5">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers..."
                className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            <div className="flex items-center gap-1">
              {[
                { value: "recent", label: "Recent" },
                { value: "value", label: "Top Value" },
                { value: "name", label: "A–Z" },
              ].map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSortBy(s.value as typeof sortBy)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    sortBy === s.value
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <Button variant="ghost" size="sm" className="ml-auto h-8 text-xs gap-1.5">
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
          </div>
        </div>

        {/* Customer Grid */}
        <div className="flex-1 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20">
                <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Search className="h-7 w-7 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground">No customers found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerCard({ customer }: { customer: Customer }) {
  const isRepeat = customer.totalProjects > 1;

  return (
    <Card hover className="group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <UserAvatar
              name={`${customer.firstName} ${customer.lastName}`}
              size="md"
              className="shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-foreground">
                  {customer.firstName} {customer.lastName}
                </p>
                {isRepeat && (
                  <Star className="h-3 w-3 text-amber-500 fill-amber-500" aria-label="Repeat customer" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {customer.totalProjects} project{customer.totalProjects !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>View Profile</DropdownMenuItem>
              <DropdownMenuItem>New Project</DropdownMenuItem>
              <DropdownMenuItem>Send Email</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive>Archive</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-1.5 mb-3">
          {customer.phone && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="h-3 w-3 shrink-0" />
              <a href={`tel:${customer.phone}`} className="hover:text-primary transition-colors" onClick={(e) => e.stopPropagation()}>
                {customer.phone}
              </a>
            </div>
          )}
          {customer.email && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Mail className="h-3 w-3 shrink-0" />
              <a href={`mailto:${customer.email}`} className="hover:text-primary transition-colors truncate" onClick={(e) => e.stopPropagation()}>
                {customer.email}
              </a>
            </div>
          )}
          {customer.address && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{customer.address.city}, {customer.address.state}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Badge variant="muted" size="sm" className="text-[10px] capitalize">
            {SOURCE_LABELS[customer.source]}
          </Badge>
          {customer.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="muted" size="sm" className="text-[10px] capitalize">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/60">
          <div>
            <p className="text-[10px] text-muted-foreground">Lifetime Value</p>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {formatCurrency(customer.totalValue)}
            </p>
          </div>
          <Link
            href={`/customers/${customer.id}`}
            className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
          >
            View <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
