import { Badge7 } from "@/components/ui/cta69-utils/badge7";
import { Button12 } from "@/components/ui/cta69-utils/button12";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface BadgeProps { label: string; }
interface ActionButton { label: string; href: string; }
interface Cta69Labels { marqueePhrase?: string; note?: string; footnote?: string; }
interface Cta69Props { badge?: BadgeProps; heading?: string; button?: ActionButton; labels?: Cta69Labels; className?: string; }
export const cta69Demo: Cta69Props = {
 badge: { label: "Last word" }, heading: "Let's make something worth keeping.",
 button: { label: "Start the conversation", href: "/upload" },
 labels: { marqueePhrase: "Worth keeping", note: "Every conversation becomes a searchable record of decisions and commitments.", footnote: "Your meetings. Your workspace. Your intelligence." }
};
const REPEATS = 8;
export function Cta69({ badge, heading, button, labels = {}, className }: Cta69Props) {
 const marqueeLine = labels.marqueePhrase ? `${labels.marqueePhrase} · `.repeat(REPEATS) : "";
 return <section className={cn("relative w-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#11131c] py-16 md:py-20", className)}>
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden select-none">
   {labels.marqueePhrase && <div className="flex w-max animate-marquee whitespace-nowrap text-white/[0.035]">{[0,1].map(copy => <span key={copy} className="font-display text-[21vw] font-bold leading-none tracking-[-.09em]">{marqueeLine}</span>)}</div>}
  </div>
  <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
   {badge && <Badge7 label={badge.label} />}
   {heading && <h2 className="mt-7 max-w-3xl font-display text-4xl font-semibold leading-[1.06] tracking-[-.055em] text-foreground md:text-6xl">{heading}</h2>}
   {labels.note && <p className="mt-5 max-w-xl text-base leading-7 text-slate-400 md:text-lg">{labels.note}</p>}
   {button && <div className="mt-9"><Button12 label={button.label}><Link to={button.href}>{button.label}</Link></Button12></div>}
   {labels.footnote && <p className="mt-6 text-xs tracking-wide text-slate-500">{labels.footnote}</p>}
  </div>
 </section>;
}
export default Cta69;