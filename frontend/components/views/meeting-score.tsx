"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Loader2, Sparkles } from "lucide-react"
import { useMeeting } from "@/lib/meeting-context"

const API = "http://localhost:8000"

function scoreColor(score: number) {
  if (score >= 85) return "text-grad-teal"
  if (score >= 70) return "text-grad-orange"
  return "text-grad-pink"
}

function barGradient(score: number) {
  if (score >= 85) return "from-grad-teal to-grad-purple"
  if (score >= 70) return "from-grad-orange to-grad-pink"
  return "from-grad-pink to-grad-purple"
}

export function MeetingScore() {
  const { meetingData } = useMeeting()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ score: number; breakdown: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function fetchScore() {
    if (!meetingData) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/api/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: meetingData.transcript,
          actions: meetingData.actions,
          decisions: meetingData.decisions,
          speaker_words: meetingData.speaker_words,
        }),
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setError("Couldn't reach the backend. Is it running on port 8000?")
    } finally {
      setLoading(false)
    }
  }

  const circumference = 2 * Math.PI * 70
  const overall = result?.score ?? 0

  if (!meetingData) {
    return (
      <div className="grid gap-6">
        <div>
          <h2 className="text-xl font-semibold">Meeting score</h2>
          <p className="text-sm text-muted-foreground">Process a meeting first to score it.</p>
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
        <h2 className="text-xl font-semibold">Meeting score</h2>
        <p className="text-sm text-muted-foreground">A composite quality score across four dimensions.</p>
      </div>

      {!result ? (
        <Card className="border-border bg-card">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <p className="text-sm text-muted-foreground">Ready to score: <span className="font-medium text-foreground">{meetingData.meeting_name}</span></p>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button onClick={fetchScore} disabled={loading}
              className="bg-gradient-to-r from-grad-purple to-grad-pink text-white hover:opacity-90">
              {loading ? <><Loader2 className="size-4 animate-spin" />Scoring…</> : <><Sparkles className="size-4" />Score this meeting</>}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border bg-card lg:col-span-1">
            <CardContent className="flex flex-col items-center justify-center gap-4 py-8">
              <div className="relative flex size-44 items-center justify-center">
                <svg className="size-44 -rotate-90" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="70" fill="none" stroke="var(--secondary)" strokeWidth="14" />
                  <circle cx="80" cy="80" r="70" fill="none" stroke="url(#scoreGrad)" strokeWidth="14"
                    strokeLinecap="round" strokeDasharray={circumference}
                    strokeDashoffset={circumference - (overall / 100) * circumference} />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--grad-purple)" />
                      <stop offset="50%" stopColor="var(--grad-pink)" />
                      <stop offset="100%" stopColor="var(--grad-orange)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className={cn("text-5xl font-bold", scoreColor(overall))}>{overall}</span>
                  <span className="text-xs text-muted-foreground">out of 100</span>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setResult(null)}>Re-score</Button>
            </CardContent>
          </Card>

          <Card className="border-border bg-card lg:col-span-2">
            <CardContent className="pt-6">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">
                {result.breakdown}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
