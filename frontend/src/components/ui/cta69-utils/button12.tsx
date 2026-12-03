import * as React from "react";
import { Button } from "@/components/ui/button";
export function Button12({ label, children }: { label: string; children: React.ReactNode }) {
  return <Button asChild size="lg" className="rounded-full px-7">{React.cloneElement(children as React.ReactElement, { "aria-label": label })}</Button>;
}