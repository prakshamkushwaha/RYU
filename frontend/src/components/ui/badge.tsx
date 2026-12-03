import * as React from "react";
import { cn } from "@/lib/utils";
export function Badge({ className, tone = "neutral", ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "green" | "violet" | "amber" | "red" }) {
 const tones = { neutral: "bg-white/[0.07] text-slate-300 border-white/10", green: "bg-emerald-400/10 text-emerald-300 border-emerald-300/20", violet: "bg-violet/10 text-violet-200 border-violet/20", amber: "bg-amber-300/10 text-amber-200 border-amber-200/20", red: "bg-rose-400/10 text-rose-200 border-rose-300/20" };
 return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide", tones[tone], className)} {...props} />;
}