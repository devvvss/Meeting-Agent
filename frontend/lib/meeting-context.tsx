"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type ActionItem = {
  id: string
  task: string
  owner: string
  deadline: string
  status: "todo" | "in-progress" | "done"
}

export type MeetingData = {
  meeting_name: string
  summary: string
  actions: string
  decisions: string
  questions: string
  action_items: ActionItem[]
  speaker_words: Record<string, number>
  speaker_lines: Record<string, number>
  transcript: string
  stats: {
    total_words: number
    total_speakers: number
    total_actions: number
    participants: number
  }
}

type MeetingContextType = {
  meetingData: MeetingData | null
  setMeetingData: (data: MeetingData) => void
  actionItems: ActionItem[]
  setActionItems: (items: ActionItem[]) => void
}

const MeetingContext = createContext<MeetingContextType | null>(null)

export function MeetingProvider({ children }: { children: ReactNode }) {
  const [meetingData, setMeetingData] = useState<MeetingData | null>(null)
  const [actionItems, setActionItems] = useState<ActionItem[]>([])

  function handleSetMeetingData(data: MeetingData) {
    setMeetingData(data)
    // map backend action items to frontend format
    const mapped = (data.action_items || []).map((item, i) => ({
      id: `a${i}`,
      task: item.task || "",
      owner: item.owner || "Unassigned",
      deadline: item.deadline || "Not specified",
      status: "todo" as const,
    }))
    setActionItems(mapped)
  }

  return (
    <MeetingContext.Provider
      value={{ meetingData, setMeetingData: handleSetMeetingData, actionItems, setActionItems }}
    >
      {children}
    </MeetingContext.Provider>
  )
}

export function useMeeting() {
  const ctx = useContext(MeetingContext)
  if (!ctx) throw new Error("useMeeting must be used inside MeetingProvider")
  return ctx
}
