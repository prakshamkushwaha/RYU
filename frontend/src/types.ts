export interface User { id: number; name: string; email: string; }
export interface MeetingSummary { id: number; title: string; filename: string; status: string; language?: string | null; duration?: number; summary?: string; created_at?: string | null; task_count?: number; }
export interface Segment { start: number; end: number; text: string; }
export interface TaskItem { id: number; meeting_id: number; task: string; owner?: string | null; deadline?: string | null; priority: string; status: "pending" | "in_progress" | "completed"; evidence?: string; meeting_title?: string; }
export interface Meeting extends MeetingSummary { transcript: string; segments: Segment[]; key_points: string[]; decisions: string[]; tasks: TaskItem[]; }
export interface DashboardData { total_meetings: number; total_tasks: number; pending_tasks: number; completed_tasks: number; recent_meetings: Array<Pick<MeetingSummary, "id" | "title" | "summary" | "created_at" | "duration">>; }
