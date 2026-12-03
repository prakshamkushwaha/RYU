import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Activity, AudioLines, BarChart3, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, Command, FileClock, FolderKanban, LayoutDashboard, LogOut, Menu, Mic2, Settings2, Sparkles, Target, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/utils";
import { cn } from "@/lib/utils";
const nav = [
 { label: "Workspace", items: [{ label: "Overview", to: "/", icon: LayoutDashboard }, { label: "Meetings", to: "/meetings", icon: CalendarDays }, { label: "Calendar", to: "/calendar", icon: CalendarDays }, { label: "Action items", to: "/tasks", icon: Target }] },
 { label: "Insights", items: [{ label: "Analytics", to: "/analytics", icon: BarChart3 }, { label: "AI assistant", to: "/assistant", icon: Sparkles }, { label: "Settings", to: "/settings", icon: Settings2 }] }
];
export default function AppShell() {
 const { user, logout } = useAuth();
 const [collapsed, setCollapsed] = useState(false);
 const [mobileOpen, setMobileOpen] = useState(false);
 const location = useLocation();
 const title = location.pathname === "/" ? "Overview" : location.pathname.split("/")[1]?.replace("-", " ") || "Workspace";
 const sidebar = <div className="flex h-full flex-col px-4 py-5">
  <div className="flex items-center gap-3 px-2">
   <div className="grid h-10 w-10 place-items-center rounded-2xl bg-violet text-[#15121e] shadow-glow"><AudioLines size={22}/></div>
   {!collapsed && <div><div className="font-display text-2xl font-bold tracking-[-.08em]">ryu<span className="text-violet">.</span></div><div className="text-[9px] font-bold tracking-[.23em] text-slate-500">MEETING INTELLIGENCE</div></div>}
  </div>
  <NavLink to="/upload" onClick={() => setMobileOpen(false)} className="mt-8 flex h-11 items-center justify-center gap-2 rounded-xl bg-violet text-sm font-bold text-[#171321] transition hover:bg-violet/90"><Mic2 size={17}/>{!collapsed && "New recording"}</NavLink>
  <div className="mt-8 flex-1 space-y-8 overflow-y-auto">
   {nav.map(group => <div key={group.label}>
    {!collapsed && <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">{group.label}</p>}
    <div className="space-y-1">{group.items.map(item => <NavLink key={item.to} to={item.to} end={item.to === "/"} onClick={() => setMobileOpen(false)} title={collapsed ? item.label : undefined} className={({isActive}) => cn("flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition", isActive ? "bg-violet/10 text-violet" : "text-slate-500 hover:bg-white/[.04] hover:text-slate-200")}><item.icon size={17}/>{!collapsed && item.label}</NavLink>)}</div>
   </div>)}
  </div>
  {!collapsed && <div className="mb-4 rounded-2xl border border-violet/15 bg-violet/[.06] p-4"><div className="flex items-center gap-2 text-violet"><Sparkles size={15}/><span className="text-xs font-bold">RYU intelligence</span></div><p className="mt-2 text-xs leading-5 text-slate-500">Your conversations are becoming searchable knowledge.</p><div className="mt-3 h-1 rounded-full bg-white/10"><div className="h-1 w-2/3 rounded-full bg-violet"/></div></div>}
  <div className="flex items-center gap-3 border-t border-white/[.07] pt-4">
   <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#28243a] text-xs font-bold text-violet">{initials(user?.name)}</div>
   {!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-200">{user?.name}</p><p className="truncate text-[10px] text-slate-600">{user?.email}</p></div>}
   <button onClick={logout} title="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"><LogOut size={16}/></button>
  </div>
 </div>;
 return <div className="min-h-screen bg-background text-foreground">
  <aside className={cn("fixed inset-y-0 left-0 z-40 hidden border-r border-white/[.06] bg-[#0d1017] transition-all duration-300 lg:block", collapsed ? "w-[82px]" : "w-[250px]")}>{sidebar}<button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3 top-24 grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-[#171b25] text-slate-400">{collapsed ? <ChevronRight size={14}/> : <ChevronLeft size={14}/>}</button></aside>
  {mobileOpen && <div className="fixed inset-0 z-50 bg-black/70 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="h-full w-[270px] border-r border-white/10 bg-[#0d1017]" onClick={e => e.stopPropagation()}>{sidebar}</aside></div>}
  <div className={cn("min-h-screen transition-all duration-300", collapsed ? "lg:pl-[82px]" : "lg:pl-[250px]")}>
   <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[.06] bg-background/85 px-5 backdrop-blur-xl md:px-9">
    <div className="flex items-center gap-3"><button className="text-slate-400 lg:hidden" onClick={() => setMobileOpen(true)}><Menu/></button><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace / {title}</p><p className="mt-0.5 font-display text-sm font-semibold capitalize text-slate-200">{title}</p></div></div>
    <div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-full border border-white/[.07] bg-white/[.025] px-3 py-2 text-[10px] text-slate-500 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"/> Local workspace</div><div className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#171c27] text-xs font-bold text-slate-300">{initials(user?.name)}</div></div>
   </header>
   <main className="mx-auto max-w-[1500px] px-5 py-7 md:px-9 md:py-9"><Outlet/></main>
   <footer className="px-8 pb-7 text-center text-[10px] tracking-wide text-slate-700">RYU · MEETING INTELLIGENCE · PRIVATE BY DESIGN</footer>
  </div>
 </div>;
}