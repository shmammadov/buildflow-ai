import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary/15 text-secondary-foreground",
        destructive: "border-transparent bg-destructive/10 text-destructive border-destructive/20",
        outline: "text-foreground",
        success: "border-transparent bg-success/10 text-success border-success/20",
        warning: "border-transparent bg-warning/10 text-warning-foreground border-warning/20",
        info: "border-transparent bg-info/10 text-info border-info/20",
        muted: "border-transparent bg-muted text-muted-foreground",
        // Pipeline stages
        "stage-new": "border-slate-200 bg-slate-100 text-slate-700",
        "stage-contact": "border-blue-200 bg-blue-50 text-blue-700",
        "stage-measure": "border-violet-200 bg-violet-50 text-violet-700",
        "stage-design": "border-purple-200 bg-purple-50 text-purple-700",
        "stage-quote": "border-amber-200 bg-amber-50 text-amber-700",
        "stage-deposit": "border-emerald-200 bg-emerald-50 text-emerald-700",
        "stage-order": "border-green-200 bg-green-50 text-green-700",
        "stage-install": "border-orange-200 bg-orange-50 text-orange-700",
        "stage-complete": "border-green-400 bg-green-100 text-green-800",
        "stage-lost": "border-rose-200 bg-rose-50 text-rose-700",
        "stage-hold": "border-stone-200 bg-stone-50 text-stone-600",
      },
      size: {
        default: "px-2 py-0.5 text-xs",
        sm: "px-1.5 py-px text-[10px]",
        lg: "px-2.5 py-1 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
