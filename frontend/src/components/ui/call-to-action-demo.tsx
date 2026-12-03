import { CtaCard } from "@/components/ui/call-to-action-cta";
export default function CtaCardDemo({ onEmail }: { onEmail: (email: string) => void }) {
  return <div className="w-full"><CtaCard
    title="Let's make every meeting count."
    description="Build a private knowledge base from your conversations. Find decisions, revisit summaries and keep commitments moving."
    buttonText="Continue"
    inputPlaceholder="Your account email"
    imageSrc="https://cdn.21st.dev/assets/mirror/d6/d6ebbba9f413343efbc0d13521dc6a9c607dbbd3e4795f2b756ca0467c03bf04.jpg"
    onButtonClick={onEmail}
  /></div>;
}
