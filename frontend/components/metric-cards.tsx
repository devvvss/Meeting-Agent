"use client"

import { cn } from "@/lib/utils"
import { useMeeting } from "@/lib/meeting-context"

export function MetricCards() {
  const { meetingData } = useMeeting()

  const metrics = meetingData
    ? [
        { label: "Total Words", value: meetingData.stats.total_words.toLocaleString(), delta: meetingData.meeting_name, gradient: "from-grad-purple to-grad-pink" },
        { label: "Speakers", value: String(meetingData.stats.total_speakers), delta: "Active", gradient: "from-grad-teal to-grad-purple" },
        { label: "Action Items", value: String(meetingData.stats.total_actions), delta: "Extracted", gradient: "from-grad-orange to-grad-pink" },
        { label: "Participants", value: String(meetingData.stats.participants), delta: "In meeting", gradient: "from-grad-teal to-grad-orange" },
      ]
    : [
        { label: "Total Words", value: "—", delta: "No meeting yet", gradient: "from-grad-purple to-grad-pink" },
        { label: "Speakers", value: "—", delta: "No meeting yet", gradient: "from-grad-teal to-grad-purple" },
        { label: "Action Items", value: "—", delta: "No meeting yet", gradient: "from-grad-orange to-grad-pink" },
        { label: "Participants", value: "—", delta: "No meeting yet", gradient: "from-grad-teal to-grad-orange" },
      ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {metrics.map((m) => (
        <div key={m.label} className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg", m.gradient)}>
          <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/10 blur-xl" />
          <p className="text-sm/none font-medium text-white/80">{m.label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{m.value}</p>
          <p className="mt-2 text-xs font-medium text-white/80 truncate">{m.delta}</p>
        </div>
      ))}
    </div>
  )
}
