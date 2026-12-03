import { jsPDF } from "jspdf";
import type { Meeting } from "@/types";

function safeFileName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ryu-meeting";
}
export function downloadMeetingPdf(meeting: Meeting) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const left = 18, width = 174;
  let y = 20;
  const addText = (text: string, size = 10, bold = false, gap = 5) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text || "—", width);
    const needed = lines.length * (size * 0.42) + gap;
    if (y + needed > 278) { doc.addPage(); y = 20; }
    doc.text(lines, left, y);
    y += needed;
  };
  doc.setTextColor(120, 94, 190); addText("RYU  /  MEETING INTELLIGENCE", 9, true, 8);
  doc.setTextColor(25, 27, 35); addText(meeting.title, 21, true, 8);
  doc.setTextColor(105, 110, 122); addText(`Date: ${meeting.created_at ? new Date(meeting.created_at).toLocaleString() : "Not available"}   |   Duration: ${Math.round((meeting.duration || 0) / 60)} min`, 9, false, 10);
  doc.setDrawColor(220, 220, 228); doc.line(left, y, left + width, y); y += 8;
  doc.setTextColor(25, 27, 35); addText("EXECUTIVE SUMMARY", 12, true, 3);
  doc.setTextColor(75, 79, 90); addText(meeting.summary || "No summary available.", 10, false, 8);
  addText("KEY POINTS", 12, true, 3);
  (meeting.key_points || []).forEach((point, i) => addText(`${i + 1}. ${point}`, 10, false, 2));
  addText("DECISIONS", 12, true, 3);
  if (meeting.decisions?.length) meeting.decisions.forEach((decision, i) => addText(`${i + 1}. ${decision}`, 10, false, 2));
  else addText("No explicit decisions were captured.", 10, false, 3);
  addText("ACTION ITEMS", 12, true, 3);
  if (meeting.tasks?.length) meeting.tasks.forEach((task, i) => addText(`${i + 1}. ${task.task}\nOwner: ${task.owner || "Not specified"} | Deadline: ${task.deadline || "Not specified"} | Priority: ${task.priority || "Unknown"} | Status: ${task.status}`, 9, false, 4));
  else addText("No action items were captured.", 10, false, 3);
  doc.setFontSize(8); doc.setTextColor(145, 148, 158);
  doc.text("Generated from the meeting data stored in your RYU workspace.", left, 287);
  doc.save(`${safeFileName(meeting.title)}-summary.pdf`);
}
