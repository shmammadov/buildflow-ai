"use client";

import React, { useState } from "react";
import {
  Upload,
  FileText,
  Image,
  FileSpreadsheet,
  Search,
  Filter,
  MoreHorizontal,
  Download,
  Eye,
  Trash2,
  Link2,
  FolderOpen,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Topbar } from "@/components/layout/topbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate, cn } from "@/lib/utils";

const MOCK_DOCUMENTS = [
  { id: "d1", name: "Martinez Kitchen - Measurement Sheet.pdf", type: "measurement", size: "2.4 MB", leadTitle: "Martinez Kitchen Remodel", date: new Date("2025-01-10"), uploadedBy: "Mike Davis" },
  { id: "d2", name: "Kim Luxury Home - Design Proposal v2.pdf", type: "design", size: "8.1 MB", leadTitle: "Kim Luxury Home Transformation", date: new Date("2025-01-14"), uploadedBy: "Jessica Chen" },
  { id: "d3", name: "Quote #Q-2025-0142 - Martinez.pdf", type: "quote", size: "1.2 MB", leadTitle: "Martinez Kitchen Remodel", date: new Date("2025-01-15"), uploadedBy: "Mike Davis" },
  { id: "d4", name: "Walsh Closet - Signed Contract.pdf", type: "contract", size: "0.8 MB", leadTitle: "Walsh Closet Organization System", date: new Date("2025-01-12"), uploadedBy: "Emily Thompson" },
  { id: "d5", name: "Bradley Garage - Invoice #INV-2025-001.pdf", type: "invoice", size: "0.5 MB", leadTitle: "Bradley Garage & Office Storage", date: new Date("2025-01-08"), uploadedBy: "Mike Davis" },
  { id: "d6", name: "Sterling Kitchen - Before Photos.zip", type: "photo", size: "45.2 MB", leadTitle: "Sterling Dream Kitchen", date: new Date("2025-01-20"), uploadedBy: "Jessica Chen" },
  { id: "d7", name: "Patel Kitchen - Permit Application.pdf", type: "permit", size: "1.8 MB", leadTitle: "Patel Kitchen & Bath Package", date: new Date("2025-01-17"), uploadedBy: "Sarah Johnson" },
  { id: "d8", name: "Kim Luxury - Measurement Sheet.pdf", type: "measurement", size: "3.1 MB", leadTitle: "Kim Luxury Home Transformation", date: new Date("2025-01-05"), uploadedBy: "Mike Davis" },
];

const DOC_TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; border: string }> = {
  quote: { icon: FileText, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
  contract: { icon: FileText, color: "text-green-600", bg: "bg-green-50", border: "border-green-100" },
  design: { icon: Image, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-100" },
  photo: { icon: Image, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
  measurement: { icon: FileSpreadsheet, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-100" },
  invoice: { icon: FileText, color: "text-red-600", bg: "bg-red-50", border: "border-red-100" },
  permit: { icon: FileText, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
  other: { icon: FileText, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-100" },
};

const DOC_TYPES = ["all", "quote", "contract", "design", "measurement", "invoice", "photo", "permit"];

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isDragging, setIsDragging] = useState(false);

  const filtered = MOCK_DOCUMENTS.filter((doc) => {
    const matchSearch = !search || doc.name.toLowerCase().includes(search.toLowerCase()) || doc.leadTitle.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || doc.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalSize = MOCK_DOCUMENTS.reduce((sum, doc) => {
    const num = parseFloat(doc.size);
    const unit = doc.size.includes("MB") ? 1 : 0.001;
    return sum + num * unit;
  }, 0);

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Documents"
        subtitle={`${MOCK_DOCUMENTS.length} files · ${totalSize.toFixed(1)} MB used`}
        actions={
          <Button size="sm" className="gap-1.5 h-8 text-xs">
            <Upload className="h-3.5 w-3.5" /> Upload
          </Button>
        }
      />

      <div className="pt-14 flex flex-col min-h-screen">
        {/* Upload Drop Zone */}
        <div className="mx-5 mt-5">
          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-8 transition-colors cursor-pointer",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={() => setIsDragging(false)}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted mb-3">
              <Upload className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">Drop files here or click to upload</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG, ZIP up to 50MB each</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="sticky top-14 z-20 bg-background/95 backdrop-blur-sm border-b border-border px-5 py-2.5 mt-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {DOC_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium capitalize shrink-0 transition-colors",
                    typeFilter === type
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Document Grid */}
        <div className="flex-1 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map((doc) => {
              const config = DOC_TYPE_CONFIG[doc.type] || DOC_TYPE_CONFIG.other;
              const Icon = config.icon;

              return (
                <Card key={doc.id} hover className="group overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
                        config.bg, config.border
                      )}>
                        <Icon className={cn("h-5 w-5", config.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate" title={doc.name}>
                          {doc.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {doc.leadTitle}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge variant="muted" size="sm" className="text-[10px] capitalize">
                            {doc.type}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">{doc.size}</span>
                          <span className="text-[10px] text-muted-foreground">· {formatDate(doc.date, "MMM d")}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem>
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-3.5 w-3.5" /> Download
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Link2 className="h-3.5 w-3.5" /> Copy Link
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem destructive>
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                      <span className="text-[10px] text-muted-foreground">by {doc.uploadedBy}</span>
                      <span className="text-[10px] text-muted-foreground">{formatDate(doc.date)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <FolderOpen className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-sm text-muted-foreground">No documents found</p>
              <Button size="sm" variant="outline" className="mt-4 h-7 text-xs gap-1">
                <Plus className="h-3 w-3" /> Upload First Document
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
