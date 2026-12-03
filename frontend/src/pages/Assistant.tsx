import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "@/api";
import type { MeetingSummary } from "@/types";
import PageHeader from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function Assistant(){
 const [meetings,setMeetings]=useState<MeetingSummary[]>([]);const [query,setQuery]=useState("");
 useEffect(()=>{api.get<{meetings:MeetingSummary[]}>("/api/meetings").then(r=>setMeetings(r.data.meetings||[]));},[]);
 return <><PageHeader eyebrow="MEETING ASSISTANT" title="Find the signal in your conversations." description="Choose a meeting to ask questions against its transcript. Answers are grounded in that meeting's stored content."/>
 <Card className="mb-5 overflow-hidden"><div className="bg-gradient-to-r from-violet/[.12] via-transparent to-emerald-300/[.04] p-6 md:p-8"><div className="flex items-center gap-3 text-violet"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet/10"><Sparkles size={19}/></div><span className="text-[10px] font-bold uppercase tracking-[.2em]">RYU intelligence</span></div><h2 className="mt-5 max-w-2xl font-display text-2xl font-semibold tracking-tight text-white md:text-3xl">Ask better questions of the meetings you've already had.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">Open any meeting and ask about decisions, owners, deadlines, unresolved questions or next steps.</p></div></Card>
 <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-lg font-semibold">Select a meeting</h3><span className="text-xs text-slate-600">{meetings.length} available</span></div>
 <div className="grid gap-3 md:grid-cols-2">{meetings.map(m=><Link key={m.id} to={`/meetings/${m.id}`} className="group rounded-2xl border border-white/[.07] bg-card p-5 transition hover:border-violet/30"><div className="flex items-start justify-between"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet/10 text-violet"><MessageCircle size={18}/></div><ArrowRight size={16} className="text-slate-700 group-hover:text-violet"/></div><p className="mt-4 text-sm font-semibold text-slate-200">{m.title}</p><p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{m.summary||m.filename}</p><p className="mt-4 text-[10px] font-bold uppercase tracking-[.16em] text-violet">Ask this meeting</p></Link>)}</div>
 {!meetings.length&&<div className="rounded-xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-600">Process a meeting before using the assistant.</div>}
 </>;
}