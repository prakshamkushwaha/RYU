import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => <input ref={ref} className={cn("h-11 w-full rounded-xl border border-white/10 bg-[#0b0e15] px-3.5 text-sm text-foreground outline-none placeholder:text-slate-600 focus:border-violet/60 focus:ring-2 focus:ring-violet/10", className)} {...props} />);
Input.displayName = "Input";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => <textarea ref={ref} className={cn("min-h-28 w-full rounded-xl border border-white/10 bg-[#0b0e15] px-3.5 py-3 text-sm text-foreground outline-none placeholder:text-slate-600 focus:border-violet/60 focus:ring-2 focus:ring-violet/10", className)} {...props} />);
Textarea.displayName = "Textarea";