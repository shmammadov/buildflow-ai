"use client";

import React, { useState } from "react";
import {
  Building2,
  Users,
  Bell,
  Shield,
  CreditCard,
  Palette,
  Zap,
  ChevronRight,
  Check,
  Save,
  Plus,
  Trash2,
  Mail,
  Phone,
  Globe,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { Topbar } from "@/components/layout/topbar";
import { cn, ROLE_LABELS } from "@/lib/utils";
import { MOCK_USERS } from "@/lib/mock-data";

type SettingsSection =
  | "company"
  | "team"
  | "pipeline"
  | "notifications"
  | "integrations"
  | "billing"
  | "security";

const SETTINGS_NAV = [
  { id: "company" as const, label: "Company", icon: Building2 },
  { id: "team" as const, label: "Team & Roles", icon: Users },
  { id: "pipeline" as const, label: "Pipeline Stages", icon: Zap },
  { id: "notifications" as const, label: "Notifications", icon: Bell },
  { id: "integrations" as const, label: "Integrations", icon: Globe },
  { id: "billing" as const, label: "Billing & Plan", icon: CreditCard },
  { id: "security" as const, label: "Security", icon: Shield },
];

export default function SettingsPage() {
  const [section, setSection] = useState<SettingsSection>("company");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar
        title="Settings"
        subtitle="Manage your workspace and preferences"
        actions={
          <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={handleSave}>
            {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saved ? "Saved!" : "Save Changes"}
          </Button>
        }
      />

      <div className="pt-14 flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <nav className="w-56 border-r border-border overflow-y-auto shrink-0 p-3">
          <div className="space-y-0.5">
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors text-left",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 max-w-2xl">
          {section === "company" && <CompanySettings />}
          {section === "team" && <TeamSettings />}
          {section === "pipeline" && <PipelineSettings />}
          {section === "notifications" && <NotificationSettings />}
          {section === "billing" && <BillingSettings />}
        </div>
      </div>
    </div>
  );
}

function CompanySettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Company Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Update your company profile and preferences</p>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm">Company Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-6">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary text-white text-xl font-bold">
              B
            </div>
            <div>
              <Button size="sm" variant="outline" className="text-xs h-7">Upload Logo</Button>
              <p className="text-[10px] text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Company Name" defaultValue="Premier Cabinet & Closet" />
            <Input label="Website" placeholder="https://yourcompany.com" leftIcon={<Globe className="h-3.5 w-3.5" />} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Business Phone" placeholder="(555) 000-0000" leftIcon={<Phone className="h-3.5 w-3.5" />} />
            <Input label="Business Email" placeholder="info@company.com" leftIcon={<Mail className="h-3.5 w-3.5" />} />
          </div>

          <Input label="Business Address" placeholder="123 Main Street" leftIcon={<MapPin className="h-3.5 w-3.5" />} />

          <div className="grid grid-cols-3 gap-4">
            <Input label="City" placeholder="Austin" />
            <Input label="State" placeholder="TX" />
            <Input label="ZIP Code" placeholder="78701" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-sm">Business Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Timezone</label>
              <select className="flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring">
                <option>America/Chicago (CST)</option>
                <option>America/New_York (EST)</option>
                <option>America/Los_Angeles (PST)</option>
                <option>America/Denver (MST)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Currency</label>
              <select className="flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring">
                <option>USD — US Dollar</option>
                <option>CAD — Canadian Dollar</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Default Deposit %</label>
              <div className="relative">
                <input
                  type="number"
                  defaultValue={30}
                  min={1}
                  max={100}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 pr-8 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Tax Rate</label>
              <div className="relative">
                <input
                  type="number"
                  defaultValue={8.25}
                  step={0.01}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 pr-8 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Quote Valid For (days)</label>
            <input
              type="number"
              defaultValue={30}
              className="flex h-9 w-40 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TeamSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Team Members</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{MOCK_USERS.length} members in your workspace</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs h-8">
          <Plus className="h-3.5 w-3.5" /> Invite Member
        </Button>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          {MOCK_USERS.map((user) => (
            <div key={user.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors">
              <UserAvatar name={user.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  {!user.isActive && (
                    <Badge variant="muted" size="sm" className="text-[10px]">Inactive</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <Badge variant="outline" size="sm" className="text-[10px] capitalize">
                {ROLE_LABELS[user.role]}
              </Badge>
              <DropdownButton />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Pending Invitations</CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Mail className="h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-xs text-muted-foreground">No pending invitations</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PipelineSettings() {
  const stages = [
    { label: "New Lead", color: "#64748b", editable: false },
    { label: "Initial Contact", color: "#2563eb", editable: true },
    { label: "Measure Scheduled", color: "#7c3aed", editable: true },
    { label: "Measure Complete", color: "#9333ea", editable: true },
    { label: "Design Review", color: "#c026d3", editable: true },
    { label: "Quote Sent", color: "#d97706", editable: true },
    { label: "Deposit Paid", color: "#059669", editable: false },
    { label: "Materials Ordered", color: "#16a34a", editable: true },
    { label: "Delivery Scheduled", color: "#0891b2", editable: true },
    { label: "Install Scheduled", color: "#ea580c", editable: true },
    { label: "Install Complete", color: "#dc2626", editable: true },
    { label: "Project Complete", color: "#15803d", editable: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Pipeline Stages</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Customize your sales workflow stages</p>
      </div>

      <Card>
        <CardContent className="p-0 divide-y divide-border">
          {stages.map((stage, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors group">
              <div className="h-4 w-4 rounded-full shrink-0" style={{ background: stage.color }} />
              <div className="flex-1">
                {stage.editable ? (
                  <input
                    defaultValue={stage.label}
                    className="text-sm font-medium text-foreground bg-transparent border-0 p-0 focus:outline-none focus:ring-0 w-full"
                  />
                ) : (
                  <span className="text-sm font-medium text-foreground">{stage.label}</span>
                )}
              </div>
              {!stage.editable && (
                <Badge variant="muted" size="sm" className="text-[10px]">Required</Badge>
              )}
              {stage.editable && (
                <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Button variant="outline" size="sm" className="gap-1.5 text-xs">
        <Plus className="h-3.5 w-3.5" /> Add Custom Stage
      </Button>
    </div>
  );
}

function NotificationSettings() {
  const notifications = [
    { label: "New lead assigned", desc: "When a lead is assigned to you", email: true, push: true },
    { label: "Task due soon", desc: "24 hours before a task is due", email: true, push: true },
    { label: "Deal stage changed", desc: "When a lead moves to a new stage", email: false, push: true },
    { label: "AI follow-up ready", desc: "When AI generates a follow-up for you", email: true, push: true },
    { label: "Homeowner portal viewed", desc: "When a customer views their portal", email: false, push: true },
    { label: "Weekly report", desc: "Performance summary every Monday", email: true, push: false },
    { label: "Overdue follow-ups", desc: "Daily digest of stale leads", email: true, push: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Notification Preferences</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Choose what you want to be notified about</p>
      </div>

      <Card>
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <span className="flex-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notification</span>
          <span className="w-14 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</span>
          <span className="w-14 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Push</span>
        </div>
        <CardContent className="p-0 divide-y divide-border">
          {notifications.map((n, i) => (
            <div key={i} className="flex items-center gap-2 px-5 py-3">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{n.label}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
              <div className="w-14 flex justify-center">
                <input type="checkbox" defaultChecked={n.email} className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer" />
              </div>
              <div className="w-14 flex justify-center">
                <input type="checkbox" defaultChecked={n.push} className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function BillingSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Billing & Subscription</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Manage your plan and payment details</p>
      </div>

      {/* Current Plan */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold text-foreground">Pro Plan</span>
                <Badge variant="default" size="sm" className="text-[10px]">Active</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">$149/month · Renews Feb 1, 2025</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-foreground">$149</p>
              <p className="text-xs text-muted-foreground">per month</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-primary/10">
            {[
              { label: "Users", value: "5 / 10" },
              { label: "Leads", value: "Unlimited" },
              { label: "Storage", value: "50GB" },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <p className="text-sm font-semibold text-foreground">{item.value}</p>
                <p className="text-[10px] text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { name: "Starter", price: "$49", features: ["3 users", "Up to 100 leads", "Basic pipeline", "5GB storage"], current: false },
          { name: "Pro", price: "$149", features: ["10 users", "Unlimited leads", "AI features", "50GB storage", "Homeowner portal", "Analytics"], current: true },
          { name: "Enterprise", price: "Custom", features: ["Unlimited users", "Unlimited leads", "Custom AI training", "500GB storage", "White label", "API access"], current: false },
        ].map((plan) => (
          <Card
            key={plan.name}
            className={cn("relative", plan.current && "border-primary ring-1 ring-primary")}
          >
            {plan.current && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                <Badge variant="default" size="sm" className="text-[10px]">Current Plan</Badge>
              </div>
            )}
            <CardContent className="p-4">
              <p className="text-sm font-bold text-foreground">{plan.name}</p>
              <p className="text-xl font-black text-foreground mt-1">
                {plan.price}
                {plan.price !== "Custom" && <span className="text-xs font-normal text-muted-foreground">/mo</span>}
              </p>
              <div className="mt-3 space-y-1.5">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                    <span className="text-[10px] text-muted-foreground">{f}</span>
                  </div>
                ))}
              </div>
              <Button
                size="sm"
                variant={plan.current ? "outline" : "default"}
                className="w-full mt-4 text-xs h-7"
                disabled={plan.current}
              >
                {plan.current ? "Current" : plan.price === "Custom" ? "Contact Sales" : "Upgrade"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DropdownButton() {
  return (
    <button className="opacity-0 group-hover:opacity-100 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="19" cy="12" r="1" fill="currentColor" />
        <circle cx="5" cy="12" r="1" fill="currentColor" />
      </svg>
    </button>
  );
}
