"use client"

import { cn } from "@/lib/utils"
import {
  AudioLines,
  ListChecks,
  Gauge,
  Mail,
  MessageSquare,
  Search,
  Sparkles,
  FileText,
  Clock,
} from "lucide-react"
import { useEffect, useState } from "react"

export type ViewKey =
  | "process"
  | "actions"
  | "score"
  | "email"
  | "chat"
  | "search"

const nav: { key: ViewKey; label: string; icon: typeof AudioLines }[] = [
  { key: "process", label: "Process Meeting", icon: AudioLines },
  { key: "actions", label: "Action Tracker", icon: ListChecks },
  { key: "score", label: "Meeting Score", icon: Gauge },
  { key: "email", label: "Follow-up Email", icon: Mail },
  { key: "chat", label: "Chat", icon: MessageSquare },
  { key: "search", label: "Search Memory", icon: Search },
]

const API = "http://localhost:8000"

export function Sidebar({
  active,
  onChange,
}: {
  active: ViewKey
  onChange: (key: ViewKey) => void
}) {
  const [reports, setReports] = useState<string[]>([])

  useEffect(() => {
    fetch(`${API}/api/reports`)
      .then((r) => r.json())
      .then((d) => setReports(d.reports ?? []))
      .catch(() => {})
  }, [])

  return (
    <aside className="flex h-full w-full flex-col gap-6 bg-sidebar p-4">
      <div className="flex items-center gap-3 px-2 pt-2">
        <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-grad-purple via-grad-pink to-grad-orange">
          <Sparkles className="size-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-sidebar-foreground">MeetingIQ</p>
          <p className="text-xs text-muted-foreground">Meeting intelligence</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {nav.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-md transition-all",
                  isActive
                    ? "bg-gradient-to-br from-grad-purple to-grad-pink text-white"
                    : "bg-sidebar-accent/50 text-muted-foreground group-hover:text-sidebar-foreground",
                )}
              >
                <Icon className="size-4" />
              </span>
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Meeting History */}
      {reports.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 px-2">
            <Clock className="size-3.5 text-muted-foreground" />
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Meetings
            </p>
          </div>
          <div className="flex flex-col gap-1">
            {reports.slice(0, 5).map((name) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground transition-colors cursor-default"
              >
                <FileText className="size-3.5 shrink-0" />
                <span className="truncate">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto rounded-xl border border-sidebar-border bg-gradient-to-br from-grad-purple/15 to-grad-teal/10 p-4">
        <p className="text-sm font-medium text-sidebar-foreground">Pro workspace</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Unlimited transcripts, AI summaries, and team memory.
        </p>
      </div>
    </aside>
  )
}