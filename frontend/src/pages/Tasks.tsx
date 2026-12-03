import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, Clock3, ListTodo, Target } from "lucide-react";
import api, { getErrorMessage } from "@/api";
import type { TaskItem } from "@/types";
import PageHeader from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
export default function Tasks(){
 const [tasks,setTasks]=useState<TaskItem[]>([]);const [filter,setFilter]=useState("all");const [error,setError]=useState("");
 async function load(){try{const r=await api.get<{tasks:TaskItem[]}>("/api/tasks");setTasks(r.data.tasks||[]);}catch(e){setError(getErrorMessage(e));}}
 useEffect(()=>{load();},[]);
 async function update(id:number,status:TaskItem["status"]){try{await api.patch(`/api/tasks/${id}`,{status});setTasks(old=>old.map(t=>t.id===id?{...t,status}:t));}catch(e){setError(getErrorMessage(e,"Could not update task"));}}
 const visible=useMemo(()=>tasks.filter(t=>filter==="all"||t.status===filter),[tasks,filter]);
 const counts={pending:tasks.filter(t=>t.status==="pending").length,in_progress:tasks.filter(t=>t.status==="in_progress").length,completed:tasks.filter(t=>t.status==="completed").length};
 return <><PageHeader eyebrow="FOLLOW-THROUGH" title="Action centre" description="A single place for every commitment extracted from your meetings."/>
 <div className="mb-5 grid gap-3 sm:grid-cols-3"><Mini label="To do" value={counts.pending} icon={Circle}/><Mini label="In progress" value={counts.in_progress} icon={Clock3}/><Mini label="Completed" value={counts.completed} icon={CheckCircle2}/></div>
 <div className="mb-4 flex flex-wrap gap-2">{[["all","All tasks"],["pending","To do"],["in_progress","In progress"],["completed","Completed"]].map(([v,l])=><button key={v} onClick={()=>setFilter(v)} className={`rounded-full px-4 py-2 text-xs font-semibold ${filter===v?"bg-violet text-[#15121e]":"border border-white/10 text-slate-500 hover:text-white"}`}>{l}</button>)}</div>
 {error&&<p className="mb-3 rounded-xl bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
 <Card><CardContent className="space-y-2 p-3 md:p-5">{visible.length?visible.map(t=><div key={t.id} className="flex flex-col gap-3 rounded-xl border border-white/[.06] bg-white/[.015] p-4 md:flex-row md:items-center"><button title="Mark completed" onClick={()=>update(t.id,t.status==="completed"?"pending":"completed")} className={t.status==="completed"?"text-emerald-300":"text-slate-600 hover:text-violet"}>{t.status==="completed"?<CheckCircle2 size={20}/>:<Circle size={20}/>}</button><div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${t.status==="completed"?"text-slate-500 line-through":"text-slate-200"}`}>{t.task}</p><p className="mt-1 text-[11px] text-slate-600">{t.meeting_title||`Meeting #${t.meeting_id}`} · Owner: {t.owner||"Not specified"} · Due: {t.deadline||"Not specified"}</p></div><Badge tone={t.priority==="high"?"amber":"neutral"}>{t.priority||"unknown"} priority</Badge><select aria-label="Task status" value={t.status} onChange={e=>update(t.id,e.target.value as TaskItem["status"])} className="h-9 rounded-lg border border-white/10 bg-[#0b0e15] px-2 text-xs text-slate-300 outline-none"><option value="pending">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div>):<div className="py-16 text-center"><ListTodo className="mx-auto text-slate-600" size={28}/><p className="mt-3 text-sm font-semibold text-slate-300">Nothing in this view</p><p className="mt-1 text-xs text-slate-600">Tasks extracted from meetings will show here.</p></div>}</CardContent></Card>
 </>;
}
function Mini({label,value,icon:Icon}:{label:string;value:number;icon:typeof Circle}){return <div className="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-card p-4"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet/10 text-violet"><Icon size={18}/></div><div><p className="font-display text-2xl font-semibold">{value}</p><p className="text-[11px] text-slate-600">{label}</p></div></div>;}