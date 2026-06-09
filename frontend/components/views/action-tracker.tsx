"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { CalendarDays } from "lucide-react"
import { useMeeting } from "@/lib/meeting-context"

type Status = "todo" | "in-progress" | "done"

const statusConfig: Record<Status, { label: string; className: string }> = {
  todo: { label: "To do", className: "bg-muted text-muted-foreground" },
  "in-progress": { label: "In progress", className: "bg-grad-orange/20 text-grad-orange" },
  done: { label: "Done", className: "bg-grad-teal/20 text-grad-teal" },
}

export function ActionTracker() {
  const { meetingData, actionItems, setActionItems } = useMeeting()

  const speakers = meetingData ? Object.keys(meetingData.speaker_words) : []

  function update(id: string, patch: Partial<typeof actionItems[0]>) {
    setActionItems(actionItems.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  if (!meetingData || actionItems.length === 0) {
    return (
      <div className="grid gap-6">
        <div>
          <h2 className="text-xl font-semibold">Action tracker</h2>
          <p className="text-sm text-muted-foreground">Process a meeting first to see action items.</p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          No action items yet. Upload and analyze a transcript to get started.
        </div>
      </div>
    )
  }

  const done = actionItems.filter((i) => i.status === "done").length

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-semibold">Action tracker</h2>
        <p className="text-sm text-muted-foreground">
          {actionItems.length} action items · {done}/{actionItems.length} completed
        </p>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-gradient-to-r from-grad-teal to-grad-purple transition-all"
          style={{ width: `${actionItems.length ? (done / actionItems.length) * 100 : 0}%` }}
        />
      </div>

      <div className="grid gap-3">
        {actionItems.map((item) => (
          <Card key={item.id} className="border-border bg-card">
            <CardContent className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="flex-1 text-sm font-medium text-foreground">{item.task}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Select value={item.owner} onValueChange={(v) => update(item.id, { owner: v })}>
                  <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Unassigned">Unassigned</SelectItem>
                    {speakers.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>

                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CalendarDays className="size-4" />
                  {item.deadline === "Not specified" ? "No deadline" : item.deadline}
                </span>

                <Select value={item.status} onValueChange={(v) => update(item.id, { status: v as Status })}>
                  <SelectTrigger className={cn("w-36 border-0 font-medium", statusConfig[item.status].className)}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["todo", "in-progress", "done"] as Status[]).map((s) => (
                      <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
