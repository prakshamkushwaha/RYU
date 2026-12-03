import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, AudioLines, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "@/api";
import type { MeetingSummary } from "@/types";
import PageHeader from "@/components/PageHeader";
import MeetingListItem from "@/components/MeetingListItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function Meetings(){
 const [rows,setRows]=useState<MeetingSummary[]>([]); const [query,setQuery]=useState(""); const [period,setPeriod]=useState("all"); const [fromDate,setFromDate]=useState(""); const [toDate,setToDate]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
 useEffect(()=>{api.get<{meetings:MeetingSummary[]}>("/api/meetings").then(r=>setRows(r.data.meetings||[])).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false));},[]);
 const filtered=useMemo(()=>rows.filter(m=>{const q=`${m.title} ${m.summary||""} ${m.filename}`.toLowerCase(); if(!q.includes(query.toLowerCase()))return false; const stamp=new Date(m.created_at||0); if(fromDate && stamp < new Date(`${fromDate}T00:00:00`))return false; if(toDate && stamp > new Date(`${toDate}T23:59:59`))return false; if(period==="all")return true; const days=(Date.now()-stamp.getTime())/86400000; return period==="7"?days<=7:days<=30;}),[rows,query,period]);
 return <><PageHeader eyebrow="YOUR KNOWLEDGE BASE" title="Meeting library" description="Every conversation, saved and searchable. Open a meeting to revisit its summary, decisions, transcript and tasks." action={<Button asChild><Link to="/upload"><AudioLines size={16}/> New recording</Link></Button>}/>
 <div className="mb-5 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3.5 top-3.5 text-slate-600" size={16}/><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles, summaries or files…" className="pl-10"/></div><div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b0e15] px-3"><SlidersHorizontal size={15} className="text-slate-500"/><select value={period} onChange={e=>setPeriod(e.target.value)} className="h-10 bg-transparent text-xs text-slate-300 outline-none"><option value="all">All time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div><div className="flex items-center gap-2"><Input type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)} aria-label="From date" className="w-auto text-xs"/><Input type="date" value={toDate} onChange={e=>setToDate(e.target.value)} aria-label="To date" className="w-auto text-xs"/></div></div>
 {error&&<p className="mb-4 rounded-xl bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
 <div className="mb-3 flex items-center justify-between text-xs text-slate-600"><span>{filtered.length} {filtered.length===1?"meeting":"meetings"}</span><span>Sorted by newest</span></div>
 {loading?<div className="py-16 text-center text-sm text-slate-500">Loading your meeting library…</div>:filtered.length?<div className="space-y-2">{filtered.map(m=><MeetingListItem key={m.id} meeting={m}/>)}</div>:<div className="rounded-2xl border border-dashed border-white/10 py-16 text-center"><CalendarDays className="mx-auto text-slate-600" size={28}/><p className="mt-3 text-sm font-semibold text-slate-300">No meetings found</p><p className="mt-1 text-xs text-slate-600">{query?"Try a different search.":"Your processed recordings will appear here."}</p></div>}
 </>;
}