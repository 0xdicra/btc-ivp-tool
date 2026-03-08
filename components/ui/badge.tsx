import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "secondary" | "destructive" | "outline";

const styles: Record<Variant, string> = {
  default: "bg-slate-900 text-white",
  secondary: "bg-stone-100 text-slate-900",
  destructive: "bg-red-100 text-red-700",
  outline: "border border-stone-300 text-slate-700"
};

export function Badge({ className, variant = "default", ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: Variant }) {
  return (
    <div className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", styles[variant], className)} {...props} />
  );
}
