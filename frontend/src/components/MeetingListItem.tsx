import { ArrowUpRight, Clock3, FileAudio } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import type { MeetingSummary } from "@/types";
import { formatDate, formatDuration } from "@/lib/utils";
export default function MeetingListItem({ meeting }: { meeting: MeetingSummary }) {
 return <Link to={`/meetings/${meeting.id}`} className="group flex flex-col gap-3 rounded-xl border border-white/[.06] bg-white/[.015] p-4 transition hover:border-violet/30 hover:bg-violet/[.035] sm:flex-row sm:items-center">
  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#202034] text-violet"><FileAudio size={18}/></div>
  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold text-slate-200 group-hover:text-white">{meeting.title}</p><Badge tone="green">Processed</Badge></div><p className="mt-1 line-clamp-1 text-xs text-slate-600">{meeting.summary || meeting.filename}</p></div>
  <div className="flex items-center gap-4 text-[11px] text-slate-600 sm:justify-end"><span className="flex items-center gap-1"><Clock3 size={13}/>{formatDuration(meeting.duration)}</span><span>{formatDate(meeting.created_at)}</span><ArrowUpRight size={15} className="text-slate-700 group-hover:text-violet"/></div>
 </Link>;
}