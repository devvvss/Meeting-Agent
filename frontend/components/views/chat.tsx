"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Send, Sparkles, Loader2 } from "lucide-react"
import { useMeeting } from "@/lib/meeting-context"

type ChatMessage = { id: string; role: "user" | "assistant"; text: string }

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

const suggestions = [
  "Summarize the key decisions",
  "What are my action items?",
  "Who talked the most?",
]

export function Chat() {
  const { meetingData } = useMeeting()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "c1",
      role: "assistant",
      text: meetingData
        ? `Hi! I've analyzed "${meetingData.meeting_name}". Ask me anything about decisions, owners, or what was discussed.`
        : "Hi! Please process a meeting first, then come back to chat about it.",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || !meetingData) return

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const form = new FormData()
      form.append("question", trimmed)
      form.append("transcript", meetingData.transcript)
      form.append("summary", meetingData.summary)
      form.append("actions", meetingData.actions)
      form.append("decisions", meetingData.decisions)

      const res = await fetch(`${API}/chat`, {
        method: "POST",
        body: form,
      })
      const data = await res.json()
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text: data.answer }])
    } catch {
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text: "Sorry, I couldn't reach the backend." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold">Chat with your meeting</h2>
        <p className="text-sm text-muted-foreground">
          {meetingData ? `Chatting about: ${meetingData.meeting_name}` : "Process a meeting first to enable chat."}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border border-border bg-card p-4 min-h-[300px] max-h-[420px]">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex items-end gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
            {m.role === "assistant" && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-grad-purple to-grad-teal text-white">
                <Sparkles className="size-3.5" />
              </span>
            )}
            <div className={cn(
              "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
              m.role === "user"
                ? "rounded-br-sm bg-gradient-to-br from-grad-purple to-grad-pink text-white"
                : "rounded-bl-sm bg-secondary text-foreground",
            )}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-end gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-grad-purple to-grad-teal text-white">
              <Sparkles className="size-3.5" />
            </span>
            <div className="rounded-2xl rounded-bl-sm bg-secondary px-4 py-2.5 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button key={s} onClick={() => send(s)} disabled={!meetingData || loading}
            className="rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40">
            {s}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="flex gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)}
          placeholder={meetingData ? "Ask about this meeting…" : "Process a meeting first…"}
          disabled={!meetingData || loading} />
        <Button type="submit" disabled={!meetingData || loading}
          className="bg-gradient-to-r from-grad-purple to-grad-pink text-white hover:opacity-90">
          <Send className="size-4" />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  )
}