import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AppShell from "@/components/AppShell";
import AuthPage from "@/pages/AuthPage";
import Dashboard from "@/pages/Dashboard";
import Meetings from "@/pages/Meetings";
import Upload from "@/pages/Upload";
import MeetingDetail from "@/pages/MeetingDetail";
import Tasks from "@/pages/Tasks";
import Analytics from "@/pages/Analytics";
import Assistant from "@/pages/Assistant";
import Settings from "@/pages/Settings";
import MeetingCalendar from "@/pages/MeetingCalendar";
function Loading(){return <div className="grid min-h-screen place-items-center bg-background text-sm text-slate-500">Loading your private workspace…</div>;}
export default function App(){const {user,loading}=useAuth();if(loading)return <Loading/>;if(!user)return <AuthPage/>;return <Routes><Route element={<AppShell/>}><Route index element={<Dashboard/>}/><Route path="upload" element={<Upload/>}/><Route path="meetings" element={<Meetings/>}/><Route path="calendar" element={<MeetingCalendar/>}/><Route path="meetings/:id" element={<MeetingDetail/>}/><Route path="tasks" element={<Tasks/>}/><Route path="analytics" element={<Analytics/>}/><Route path="assistant" element={<Assistant/>}/><Route path="settings" element={<Settings/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes>;}