"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Check, Copy, Loader2, Sparkles } from "lucide-react"
import { useMeeting } from "@/lib/meeting-context"

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("")
}

export function FollowUpEmail() {
  const { meetingData } = useMeeting()
  const speakers = meetingData ? Object.keys(meetingData.speaker_words) : []
  const [selected, setSelected] = useState<Set<string>>(new Set(speakers))
  const [email, setEmail] = useState<{ subject: string; body: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggle(name: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  async function generate() {
    if (!meetingData) return
    setLoading(true)
    setError(null)
    try {
      const form = new FormData()
      form.append("meeting_name", meetingData.meeting_name)
      form.append("summary", meetingData.summary)
      form.append("actions", meetingData.actions)
      form.append("decisions", meetingData.decisions)
      form.append("questions", meetingData.questions)
      form.append("participants", Array.from(selected).join(", "))

      const res = await fetch(`${API}/email`, {
        method: "POST",
        body: form,
      })
      const data = await res.json()
      const lines = data.email.split("\n")
      const subjectLine = lines.find((l: string) => l.toLowerCase().startsWith("subject:"))
      const subject = subjectLine ? subjectLine.replace(/^subject:\s*/i, "") : `Recap — ${meetingData.meeting_name}`
      const body = subjectLine ? lines.filter((l: string) => l !== subjectLine).join("\n").trim() : data.email
      setEmail({ subject, body })
    } catch {
      setError("Couldn't reach the backend.")
    } finally {
      setLoading(false)
    }
  }

  function copy() {
    if (!email) return
    navigator.clipboard?.writeText(`Subject: ${email.subject}\n\n${email.body}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!meetingData) {
    return (
      <div className="grid gap-6">
        <div>
          <h2 className="text-xl font-semibold">Follow-up email</h2>
          <p className="text-sm text-muted-foreground">Process a meeting first to generate an email.</p>
        </div>
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          No meeting data yet. Upload and analyze a transcript to get started.
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-semibold">Follow-up email</h2>
        <p className="text-sm text-muted-foreground">AI-drafted recap for {selected.size} recipient{selected.size === 1 ? "" : "s"}.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="border-border bg-card">
          <CardHeader><CardTitle className="text-base font-semibold">Recipients</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {speakers.map((name) => (
              <button key={name} onClick={() => toggle(name)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                  selected.has(name) ? "border-grad-purple/50 bg-grad-purple/10" : "border-border bg-secondary/40 hover:bg-secondary",
                )}>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-gradient-to-br from-grad-purple to-grad-teal text-xs text-white">{initials(name)}</AvatarFallback>
                </Avatar>
                <p className="flex-1 truncate text-sm font-medium text-foreground">{name}</p>
                <span className={cn("flex size-5 items-center justify-center rounded-full border",
                  selected.has(name) ? "border-grad-purple bg-grad-purple text-white" : "border-border")}>
                  {selected.has(name) && <Check className="size-3" />}
                </span>
              </button>
            ))}
            <Button onClick={generate} disabled={loading || selected.size === 0}
              className="mt-2 w-full bg-gradient-to-r from-grad-purple to-grad-pink text-white hover:opacity-90">
              {loading ? <><Loader2 className="size-4 animate-spin" />Generating…</> : <><Sparkles className="size-4" />Generate email</>}
            </Button>
            {error && <p className="text-xs text-red-400">{error}</p>}
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base font-semibold">Email preview</CardTitle>
            {email && (
              <Button variant="secondary" size="sm" onClick={copy}>
                {copied ? <><Check className="size-4" />Copied</> : <><Copy className="size-4" />Copy</>}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!email ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Select recipients and click Generate email.</p>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="rounded-lg border border-border bg-secondary/40 px-4 py-3">
                  <p className="text-xs text-muted-foreground">Subject</p>
                  <p className="text-sm font-medium text-foreground">{email.subject}</p>
                </div>
                <pre className="whitespace-pre-wrap rounded-lg border border-border bg-secondary/40 px-4 py-3 font-sans text-sm leading-relaxed text-foreground">
                  {email.body}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}