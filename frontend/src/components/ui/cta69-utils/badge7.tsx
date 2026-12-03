import { Badge } from "@/components/ui/badge";
export function Badge7({ label }: { label: string }) {
  return <Badge tone="violet" className="gap-2 px-3.5 py-1.5 text-[10px] uppercase tracking-[.22em]"><span className="h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_10px_#a78bfa]" />{label}</Badge>;
}