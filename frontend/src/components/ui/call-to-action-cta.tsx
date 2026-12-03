import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CtaCardProps extends React.HTMLAttributes<HTMLDivElement> {
  imageSrc: string;
  title: string;
  description: string;
  inputPlaceholder?: string;
  buttonText: string;
  onButtonClick?: (email: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.16, delayChildren: 0.08 } },
};
const itemVariants = {
  hidden: { y: 18, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 14 } },
} as const;

export const CtaCard = React.forwardRef<HTMLDivElement, CtaCardProps>(
  ({ className, imageSrc, title, description, inputPlaceholder = "Email address", buttonText, onButtonClick, ...props }, ref) => {
    const [email, setEmail] = React.useState("");
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onButtonClick?.(email.trim());
    };
    return (
      <div ref={ref} className={cn("relative isolate w-full overflow-hidden rounded-2xl border border-white/10 bg-card text-white shadow-xl", className)} {...props}>
        <img src={imageSrc} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#080a10]/95 via-[#080a10]/80 to-[#080a10]/55" />
        <motion.div className="grid min-h-[260px] grid-cols-1 items-center gap-8 p-6 md:grid-cols-2 md:p-10 lg:p-12"
          variants={containerVariants} initial="hidden" animate="visible">
          <div className="flex flex-col items-start">
            <motion.span variants={itemVariants} className="mb-4 rounded-full border border-violet/30 bg-violet/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[.2em] text-violet-200">A clearer next step</motion.span>
            <motion.h2 variants={itemVariants} className="font-display text-3xl font-semibold tracking-[-.05em] md:text-4xl">{title}</motion.h2>
            <motion.p variants={itemVariants} className="mt-4 max-w-xl text-sm leading-6 text-neutral-300 md:text-base">{description}</motion.p>
          </div>
          <motion.div variants={itemVariants} className="w-full max-w-md md:ml-auto">
            <form onSubmit={handleSubmit} className="flex w-full flex-col gap-3 sm:flex-row">
              <Input type="email" placeholder={inputPlaceholder} value={email} onChange={e => setEmail(e.target.value)}
                className="h-12 flex-grow border-white/15 bg-black/45 text-white placeholder:text-neutral-400" aria-label={inputPlaceholder} required />
              <Button type="submit" size="lg" className="h-12 shrink-0 bg-white text-black hover:bg-neutral-200">{buttonText}<ArrowRight className="ml-2 h-4 w-4"/></Button>
            </form>
            <p className="mt-3 text-[10px] leading-5 text-neutral-400">Use your work email to start a private RYU workspace. Your meeting records remain account-scoped.</p>
          </motion.div>
        </motion.div>
      </div>
    );
  }
);
CtaCard.displayName = "CtaCard";
