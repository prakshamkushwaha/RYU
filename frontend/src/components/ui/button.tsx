import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/70 disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: {
      default: "bg-violet text-[#171321] hover:bg-[#bba5ff] shadow-[0_8px_28px_rgba(167,139,250,.18)]",
      secondary: "bg-white/[0.07] text-foreground hover:bg-white/[0.12] border border-white/[0.08]",
      outline: "border border-white/10 bg-transparent text-foreground hover:bg-white/[0.06]",
      ghost: "text-muted hover:text-foreground hover:bg-white/[0.06]",
      danger: "bg-rose-500/10 text-rose-300 border border-rose-400/20 hover:bg-rose-500/20"
    },
    size: { default: "h-11 px-4", sm: "h-9 px-3 text-xs", lg: "h-12 px-6", icon: "h-10 w-10" }
  },
  defaultVariants: { variant: "default", size: "default" }
});
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean; }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = "Button";