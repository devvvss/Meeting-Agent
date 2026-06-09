"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useMeeting } from "@/lib/meeting-context"

const COLORS = [
  "from-grad-purple to-grad-pink",
  "from-grad-teal to-grad-purple",
  "from-grad-orange to-grad-pink",
  "from-grad-teal to-grad-orange",
  "from-grad-pink to-grad-purple",
]

export function SpeakerAnalytics() {
  const { meetingData } = useMeeting()

  if (!meetingData || Object.keys(meetingData.speaker_words).length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Speaker Analytics</CardTitle>
          <p className="text-sm text-muted-foreground">Who talked the most</p>
        </CardHeader>
        <CardContent>
          <p className="py-4 text-center text-sm text-muted-foreground">Process a meeting to see speaker data.</p>
        </CardContent>
      </Card>
    )
  }

  const sorted = Object.entries(meetingData.speaker_words).sort((a, b) => b[1] - a[1])
  const max = sorted[0]?.[1] ?? 1

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Speaker Analytics</CardTitle>
        <p className="text-sm text-muted-foreground">Who talked the most</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {sorted.map(([name, words], i) => {
          const pct = Math.round((words / max) * 100)
          return (
            <div key={name} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{name}</span>
                <span className="tabular-nums text-muted-foreground">{words.toLocaleString()} words</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className={cn("h-full rounded-full bg-gradient-to-r", COLORS[i % COLORS.length])}
                  style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
