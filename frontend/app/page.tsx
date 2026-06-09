"use client"

import { useState } from "react"
import { Sidebar, type ViewKey } from "@/components/sidebar"
import { MetricCards } from "@/components/metric-cards"
import { SpeakerAnalytics } from "@/components/speaker-analytics"
import { ProcessMeeting } from "@/components/views/process-meeting"
import { ActionTracker } from "@/components/views/action-tracker"
import { MeetingScore } from "@/components/views/meeting-score"
import { FollowUpEmail } from "@/components/views/follow-up-email"
import { Chat } from "@/components/views/chat"
import { SearchMemory } from "@/components/views/search-memory"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useMeeting } from "@/lib/meeting-context"

const titles: Record<ViewKey, string> = {
  process: "Process Meeting",
  actions: "Action Tracker",
  score: "Meeting Score",
  email: "Follow-up Email",
  chat: "Chat",
  search: "Search Memory",
}

export default function Page() {
  const [view, setView] = useState<ViewKey>("process")
  const { meetingData } = useMeeting()

  function renderView() {
    switch (view) {
      case "process": return <ProcessMeeting />
      case "actions": return <ActionTracker />
      case "score": return <MeetingScore />
      case "email": return <FollowUpEmail />
      case "chat": return <Chat />
      case "search": return <SearchMemory />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden w-64 shrink-0 border-r border-border md:block">
        <Sidebar active={view} onChange={setView} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <p className="text-xs text-muted-foreground">
              {meetingData ? meetingData.meeting_name : "No meeting loaded"}
            </p>
            <h1 className="text-lg font-semibold">{titles[view]}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-grad-teal/15 px-3 py-1 text-xs font-medium text-grad-teal sm:inline">
              {meetingData ? "Analysis complete" : "Ready"}
            </span>
            <Avatar className="size-9">
              <AvatarFallback className="bg-gradient-to-br from-grad-purple to-grad-orange text-sm text-white">
                JS
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto flex max-w-6xl flex-col gap-6">
            <MetricCards />
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="min-w-0">{renderView()}</div>
              <div className="lg:sticky lg:top-0">
                <SpeakerAnalytics />
              </div>
            </div>
          </div>
        </main>

        <div className="border-t border-border md:hidden">
          <Sidebar active={view} onChange={setView} />
        </div>
      </div>
    </div>
  )
}
