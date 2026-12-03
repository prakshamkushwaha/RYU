
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  FileAudio,
  FileDown,
  MessageCircle,
  Printer,
  Send,
  Trash2,
} from "lucide-react";

import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "@/api";
import type { Meeting } from "@/types";

import PageHeader from "@/components/PageHeader";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";

import { formatDate, formatDuration } from "@/lib/utils";
import { downloadMeetingPdf } from "@/lib/meeting-export";

type Tab = "summary" | "decisions" | "transcript" | "actions";

type InsightItem = {
  topic?: string;
  description?: string;
  text?: string;
  decision?: string;
  title?: string;
  [key: string]: unknown;
};

export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("summary");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{
    answer: string;
    evidence?: string[];
  } | null>(null);

  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    api
      .get<{ meeting: Meeting }>(`/api/meetings/${id}`)
      .then((response) => {
        if (active) {
          setMeeting(response.data.meeting);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            getErrorMessage(err, "Could not load meeting")
          );
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function ask() {
    if (!question.trim()) return;

    setAsking(true);

    try {
      const response = await api.post(
        `/api/meetings/${id}/ask`,
        { question }
      );

      setAnswer({
        answer:
          typeof response.data.answer === "string"
            ? response.data.answer
            : "No answer was returned.",
        evidence: Array.isArray(response.data.evidence)
          ? response.data.evidence.filter(
              (item: unknown): item is string =>
                typeof item === "string"
            )
          : [],
      });
    } catch (err) {
      setAnswer({
        answer: getErrorMessage(err, "Question failed"),
      });
    } finally {
      setAsking(false);
    }
  }

  async function remove() {
    if (deleting) return;

    const confirmed = window.confirm(
      "Permanently delete this meeting, its uploaded recording, and its action items? This cannot be undone."
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      await api.delete(`/api/meetings/${id}`);
      navigate("/meetings", { replace: true });
    } catch (err) {
      setError(
        getErrorMessage(err, "Could not delete meeting")
      );
      setDeleting(false);
    }
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-400/10 p-4 text-sm text-rose-200">
        {error}
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="py-20 text-center text-sm text-slate-500">
        Loading meeting…
      </div>
    );
  }

  // Defensive handling of API data
  const tasks = Array.isArray(meeting.tasks) ? meeting.tasks : [];
  const segments = Array.isArray(meeting.segments)
    ? meeting.segments
    : [];

  const keyPoints = Array.isArray(meeting.key_points)
    ? meeting.key_points
    : [];

  const decisions = Array.isArray(meeting.decisions)
    ? meeting.decisions
    : [];

  const tabs: [Tab, string][] = [
    ["summary", "Summary"],
    ["decisions", "Decisions"],
    ["transcript", "Transcript"],
    ["actions", `Action items (${tasks.length})`],
  ];

  return (
    <>
      <Link
        to="/meetings"
        className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-violet"
      >
        <ArrowLeft size={14} />
        Back to library
      </Link>

      <PageHeader
        eyebrow="MEETING INTELLIGENCE"
        title={meeting.title}
        description={`${meeting.filename} · ${formatDate(
          meeting.created_at
        )} · ${formatDuration(meeting.duration)} · ${
          meeting.language || "Language not detected"
        }`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer size={15} />
              Print
            </Button>

            <Button
              variant="outline"
              onClick={() => downloadMeetingPdf(meeting)}
            >
              <FileDown size={15} />
              Download PDF
            </Button>

            <Button
              variant="danger"
              onClick={remove}
              disabled={deleting}
            >
              <Trash2 size={15} />
              {deleting ? "Deleting…" : "Delete meeting"}
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <Badge tone="green">Processed</Badge>
        <Badge>{tasks.length} action items</Badge>
        <Badge tone="violet">
          {segments.length} transcript segments
        </Badge>
      </div>

      <div className="print-surface grid gap-5 xl:grid-cols-[1fr_330px]">
        <div>
          {/* Navigation tabs */}
          <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-white/[.06] bg-white/[.02] p-1">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                  tab === key
                    ? "bg-violet text-[#15121e]"
                    : "text-slate-500 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* SUMMARY TAB */}
          {tab === "summary" && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Executive summary</CardTitle>
                </CardHeader>

                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-400">
                    {typeof meeting.summary === "string"
                      ? meeting.summary
                      : "No summary was generated."}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Key discussion points</CardTitle>
                </CardHeader>

                <CardContent>
                  {keyPoints.length > 0 ? (
                    <ul className="space-y-3">
                      {keyPoints.map((point, index) => (
                        <li
                          key={index}
                          className="flex gap-3 rounded-xl bg-white/[.025] p-3 text-sm leading-6 text-slate-400"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet" />

                          <div className="min-w-0 flex-1">
                            <InsightContent value={point} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-600">
                      No key points detected.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* DECISIONS TAB */}
          {tab === "decisions" && (
            <Card>
              <CardHeader>
                <CardTitle>Decisions captured</CardTitle>

                <p className="text-xs text-slate-600">
                  Decisions explicitly identified in this meeting.
                </p>
              </CardHeader>

              <CardContent>
                {decisions.length > 0 ? (
                  <div className="space-y-3">
                    {decisions.map((decision, index) => (
                      <div
                        key={index}
                        className="flex gap-3 rounded-xl bg-white/[.025] p-4"
                      >
                        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-300/10 text-emerald-300">
                          <Check size={15} />
                        </div>

                        <div className="min-w-0 flex-1 text-sm leading-6 text-slate-300">
                          <InsightContent value={decision} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600">
                    No explicit decisions were detected in this transcript.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* TRANSCRIPT TAB */}
          {tab === "transcript" && (
            <Card>
              <CardHeader>
                <CardTitle>Full transcript</CardTitle>

                <p className="text-xs text-slate-600">
                  Timestamped transcript segments.
                </p>
              </CardHeader>

              <CardContent>
                <div className="max-h-[680px] space-y-4 overflow-y-auto pr-2">
                  {segments.length > 0 ? (
                    segments.map((segment, index) => (
                      <div key={index} className="flex gap-4">
                        <span className="h-fit rounded-md bg-violet/10 px-2 py-1 font-mono text-[10px] text-violet">
                          {Math.floor(segment.start / 60)}:
                          {String(
                            Math.floor(segment.start % 60)
                          ).padStart(2, "0")}
                        </span>

                        <p className="text-sm leading-7 text-slate-400">
                          {typeof segment.text === "string"
                            ? segment.text
                            : ""}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="whitespace-pre-wrap text-sm text-slate-600">
                      {meeting.transcript || "No transcript available."}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* ACTION ITEMS TAB */}
          {tab === "actions" && (
            <Card>
              <CardHeader>
                <CardTitle>Action items</CardTitle>

                <p className="text-xs text-slate-600">
                  Commitments extracted from the discussion.
                </p>
              </CardHeader>

              <CardContent>
                {tasks.length > 0 ? (
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-white/[.06] bg-white/[.02] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-200">
                            {typeof task.task === "string"
                              ? task.task
                              : "Untitled task"}
                          </p>

                          <Badge
                            tone={
                              task.status === "completed"
                                ? "green"
                                : task.priority === "high"
                                ? "amber"
                                : "neutral"
                            }
                          >
                            {String(task.status || "pending").replace(
                              "_",
                              " "
                            )}
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-500">
                          <span>
                            Owner: {task.owner || "Not specified"}
                          </span>

                          <span>
                            Deadline: {task.deadline || "Not specified"}
                          </span>

                          <span>
                            Priority: {task.priority || "Unknown"}
                          </span>
                        </div>

                        {task.evidence && (
                          <p className="mt-3 border-l-2 border-violet/30 pl-3 text-xs italic leading-5 text-slate-600">
                            “{task.evidence}”
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600">
                    No action items identified.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Meeting details</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 text-xs">
              <Meta
                icon={CalendarDays}
                label="Date"
                value={formatDate(meeting.created_at)}
              />

              <Meta
                icon={Clock3}
                label="Duration"
                value={formatDuration(meeting.duration)}
              />

              <Meta
                icon={FileAudio}
                label="Source file"
                value={meeting.filename}
              />
            </CardContent>
          </Card>

          {/* ASK RYU */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageCircle size={16} className="text-violet" />
                <CardTitle>Ask this meeting</CardTitle>
              </div>

              <p className="text-xs text-slate-600">
                Ask a question about the transcript.
              </p>
            </CardHeader>

            <CardContent>
              <Textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="What deadlines were discussed?"
                className="min-h-24"
              />

              <Button
                className="mt-3 w-full"
                disabled={asking || !question.trim()}
                onClick={ask}
              >
                {asking ? (
                  "Thinking…"
                ) : (
                  <>
                    Ask RYU
                    <Send size={14} />
                  </>
                )}
              </Button>

              {answer && (
                <div className="mt-4 rounded-xl border border-violet/15 bg-violet/[.05] p-3">
                  <p className="whitespace-pre-wrap text-xs leading-6 text-slate-300">
                    {answer.answer}
                  </p>

                  {answer.evidence?.map((evidence, index) => (
                    <p
                      key={index}
                      className="mt-2 border-l-2 border-violet/30 pl-2 text-[10px] italic text-slate-500"
                    >
                      “{evidence}”
                    </p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

/* Safely render AI-generated strings and structured objects */
function InsightContent({ value }: { value: unknown }) {
  if (typeof value === "string" || typeof value === "number") {
    return <p>{value}</p>;
  }

  if (typeof value === "boolean" || value == null) {
    return null;
  }

  if (Array.isArray(value)) {
    return (
      <ul className="space-y-2">
        {value.map((item, index) => (
          <li key={index}>
            <InsightContent value={item} />
          </li>
        ))}
      </ul>
    );
  }

  if (typeof value === "object") {
    const item = value as InsightItem;

    const topic =
      typeof item.topic === "string"
        ? item.topic
        : typeof item.title === "string"
        ? item.title
        : typeof item.decision === "string"
        ? item.decision
        : typeof item.text === "string"
        ? item.text
        : "";

    const description =
      typeof item.description === "string"
        ? item.description
        : "";

    if (topic || description) {
      return (
        <div className="space-y-1">
          {topic && (
            <p className="font-semibold text-slate-200">
              {topic}
            </p>
          )}

          {description && (
            <p className="text-sm leading-6 text-slate-400">
              {description}
            </p>
          )}
        </div>
      );
    }

    return (
      <p className="text-sm text-slate-400">
        {JSON.stringify(item)}
      </p>
    );
  }

  return null;
}

/* Meeting metadata component */
function Meta({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon size={15} className="shrink-0 text-slate-600" />

      <div className="min-w-0">
        <p className="text-slate-600">{label}</p>

        <p className="mt-1 break-words font-medium text-slate-300">
          {value}
        </p>
      </div>
    </div>
  );
}
