import { useEffect, useState } from "react";
import { Activity, ArrowRight, AudioLines, CheckCheck, Clock3, FileAudio, ListTodo, Sparkles, Target, TrendingUp, Zap, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import api, { getErrorMessage } from "@/api";
import type { DashboardData, MeetingSummary } from "@/types";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import MeetingListItem from "@/components/MeetingListItem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Cta69 } from "@/components/ui/cta69";
import { formatDuration } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
export default function Dashboard() {
 const {user}=useAuth(); const [data,setData]=useState<DashboardData|null>(null); const [meetings,setMeetings]=useState<MeetingSummary[]>([]); const [error,setError]=useState(""); const [deletingId,setDeletingId]=useState<number|null>(null);
 
async function loadDashboard() {
  try {
    const [d, m] = await Promise.all([
      api.get<DashboardData>("/api/dashboard"),
      api.get<{ meetings: MeetingSummary[] }>("/api/meetings")
    ]);

    setData(d.data);
    setMeetings(m.data.meetings || []);
    setError("");
  } catch (e) {
    setError(getErrorMessage(e, "Could not load dashboard"));
  }
}

useEffect(() => {
  loadDashboard();
}, []);

async function removeMeeting(meetingId: number) {
  if (deletingId !== null) return;

  const confirmed = window.confirm(
    "Permanently delete this meeting, its uploaded recording, and its action items? This cannot be undone."
  );

  if (!confirmed) return;

  setDeletingId(meetingId);

  try {
    await api.delete(`/api/meetings/${meetingId}`);
    await loadDashboard();
  } catch (e) {
    setError(getErrorMessage(e, "Could not delete meeting"));
  } finally {
    setDeletingId(null);
  }
}

 const totalMinutes=Math.round(meetings.reduce((sum,m)=>sum+(m.duration||0),0)/60);
 const completion=data&&data.total_tasks?Math.round(data.completed_tasks/data.total_tasks*100):0;
 const chartData=meetings.slice(0,8).reverse().map((m,i)=>({name:`M${i+1}`,minutes:Math.round((m.duration||0)/60),tasks:m.task_count||0}));
 return <div className="space-y-7">
  <PageHeader eyebrow="YOUR PRIVATE WORKSPACE" title={`Good to see you, ${user?.name?.split(" ")[0]||"there"}.`} description="A clear view of what your conversations are moving forward." action={<Button asChild><Link to="/upload"><AudioLines size={16}/> Process a meeting</Link></Button>}/>
  {error&&<div className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</div>}
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
   <StatCard label="Meetings processed" value={data?.total_meetings??"—"} detail="Across your workspace" icon={FileAudio} accent="violet"/>
   <StatCard label="Listening time" value={formatDuration(totalMinutes*60)} detail="Audio analysed" icon={Clock3} accent="blue"/>
   <StatCard label="Action items" value={data?.total_tasks??"—"} detail={`${data?.pending_tasks??0} still pending`} icon={ListTodo} accent="amber"/>
   <StatCard label="Tasks completed" value={data?`${completion}%`:"—"} detail={`${data?.completed_tasks??0} completed commitments`} icon={CheckCheck} accent="mint"/>
  </div>
  <div className="grid gap-4 xl:grid-cols-[1.55fr_.85fr]">
   <Card><CardHeader className="flex-row items-center justify-between"><div><CardTitle>Meeting activity</CardTitle><p className="mt-1 text-xs text-slate-600">Duration of your latest recordings</p></div><BadgeDot/></CardHeader><CardContent><div className="h-[220px] w-full">{chartData.length?<ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:12,right:8,left:-22,bottom:0}}><defs><linearGradient id="minutesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a78bfa" stopOpacity={.32}/><stop offset="100%" stopColor="#a78bfa" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#242a36" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="name" tick={{fill:"#687184",fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:"#151a25",border:"1px solid #303747",borderRadius:12,color:"#fff",fontSize:12}}/><Area type="monotone" dataKey="minutes" stroke="#a78bfa" strokeWidth={2.5} fill="url(#minutesFill)" /></AreaChart></ResponsiveContainer>:<div className="grid h-full place-items-center text-sm text-slate-600">Process your first recording to see activity.</div>}</div></CardContent></Card>
   <Card className="relative overflow-hidden"><div className="absolute -right-10 -top-12 h-48 w-48 rounded-full bg-violet/10 blur-3xl"/><CardHeader><div className="flex items-center gap-2 text-violet"><Sparkles size={16}/><span className="text-[10px] font-bold uppercase tracking-[.2em]">Your progress</span></div><CardTitle className="mt-2 text-2xl">Momentum, made visible.</CardTitle><p className="text-xs leading-5 text-slate-500">A meeting is useful when it creates clarity and action.</p></CardHeader><CardContent><div className="mt-2 flex items-end justify-between"><span className="font-display text-5xl font-semibold">{completion}<span className="text-2xl text-slate-500">%</span></span><span className="mb-1 text-[10px] text-slate-600">Task completion</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-violet to-emerald-300 transition-all" style={{width:`${completion}%`}}/></div><div className="mt-5 grid grid-cols-2 gap-2"><div className="rounded-xl bg-white/[.035] p-3"><p className="text-lg font-semibold text-white">{data?.pending_tasks??0}</p><p className="text-[10px] text-slate-600">Need attention</p></div><div className="rounded-xl bg-white/[.035] p-3"><p className="text-lg font-semibold text-white">{data?.completed_tasks??0}</p><p className="text-[10px] text-slate-600">Done</p></div></div></CardContent></Card>
  </div>
  <Card><CardHeader className="flex-row items-center justify-between"><div><CardTitle>Recent meetings</CardTitle><p className="mt-1 text-xs text-slate-600">Your latest processed conversations</p></div><Button variant="ghost" size="sm" asChild><Link to="/meetings">All meetings <ArrowRight size={14}/></Link></Button></CardHeader><CardContent className="space-y-2">{meetings.length?meetings.slice(0,5).map(m=><div key={m.id} className="flex items-center gap-2"><div className="min-w-0 flex-1"><MeetingListItem meeting={m}/></div><Button type="button" variant="danger" size="sm" disabled={deletingId!==null} onClick={()=>removeMeeting(m.id)} aria-label={`Delete ${m.title}`} title="Delete meeting">{deletingId===m.id?"Deleting…":<><Trash2 size={14}/><span className="hidden sm:inline">Delete</span></>}</Button></div>):<div className="rounded-xl border border-dashed border-white/10 py-12 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet/10 text-violet"><AudioLines/></div><p className="mt-3 text-sm font-semibold text-slate-300">Your meeting library starts here</p><p className="mt-1 text-xs text-slate-600">Upload a recording and RYU will capture the important details.</p><Button asChild className="mt-5"><Link to="/upload">Upload first meeting</Link></Button></div>}</CardContent></Card>
  <Cta69 badge={{label:"Turn talk into traction"}} heading="Make every conversation count." button={{label:"Process a new meeting",href:"/upload"}} labels={{marqueePhrase:"Worth keeping",note:"Your summaries, decisions and next steps — organised in one private workspace.",footnote:"Built for the work that happens after the meeting."}}/>
 </div>;
}
function BadgeDot(){return <span className="flex items-center gap-2 text-[10px] text-slate-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/>Latest 8</span>;}