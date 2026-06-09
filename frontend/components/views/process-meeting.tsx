"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UploadCloud, FileText, Loader2, Sparkles, CheckCircle2, AlertCircle, Download } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMeeting } from "@/lib/meeting-context"
import { toast } from "sonner"

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export function ProcessMeeting() {
  const { setMeetingData, meetingData } = useMeeting()
  const [file, setFile] = useState<File | null>(null)
  const [meetingName, setMeetingName] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    setFile(f)
    setDone(false)
    setError(null)
    if (!meetingName) setMeetingName(f.name.replace(/\.[^.]+$/, ""))
  }

  async function analyze() {
    if (!file) return
    setAnalyzing(true)
    setError(null)
    setDone(false)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("meeting_name", meetingName || file.name.replace(/\.[^.]+$/, ""))

      const res = await fetch(`${API}/analyse`, {
        method: "POST",
        body: formData,
      })

      if (!res.ok) throw new Error(await res.text() || "Server error")

      const data = await res.json()
      const transcriptText = await file.text()
      setMeetingData({ ...data, transcript: transcriptText })
      setDone(true)
      toast.success("Analysis complete!", {
        description: `${data.stats.total_actions} action items extracted`,
      })
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong"
      setError(msg)
      toast.error("Analysis failed", {
        description: "Is the backend running on port 8000?",
      })
    } finally {
      setAnalyzing(false)
    }
  }

  const d = meetingData

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div>
        <h2 className="text-xl font-semibold">Process a meeting</h2>
        <p className="text-sm text-muted-foreground">
          Upload a transcript and let MeetingIQ do the rest.
        </p>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-6 pt-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              const f = e.dataTransfer.files?.[0]
              if (f) handleFile(f)
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors",
              dragging ? "border-grad-purple bg-grad-purple/10" : "border-border bg-secondary/40 hover:border-grad-purple/60",
            )}
          >
            <input ref={inputRef} type="file" className="sr-only" accept=".txt,.vtt,.srt"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
            />
            <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-grad-purple to-grad-teal text-white">
              {file ? <FileText className="size-6" /> : <UploadCloud className="size-6" />}
            </div>
            {file ? (
              <p className="text-sm font-medium text-foreground">{file.name}</p>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">Drop your file here, or click to browse</p>
                <p className="text-xs text-muted-foreground">TXT, VTT or SRT transcript files</p>
              </div>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="meeting-name">Meeting name</Label>
            <Input id="meeting-name" placeholder="e.g. Q3 Planning Sync" value={meetingName}
              onChange={(e) => setMeetingName(e.target.value)} />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <AlertCircle className="size-4 shrink-0" />{error}
            </div>
          )}

          {done && (
            <div className="flex items-center gap-2 rounded-lg bg-grad-teal/10 px-4 py-3 text-sm text-grad-teal">
              <CheckCircle2 className="size-4 shrink-0" />
              Analysis complete! Navigate to other tabs to explore results.
            </div>
          )}

          <Button onClick={analyze} disabled={!file || analyzing}
            className="w-full bg-gradient-to-r from-grad-purple to-grad-pink text-white hover:opacity-90">
            {analyzing ? (
              <><Loader2 className="size-4 animate-spin" />Analyzing… this may take 10–20 seconds</>
            ) : (
              <><Sparkles className="size-4" />Analyze meeting</>
            )}
          </Button>
        </CardContent>
      </Card>

      {d && done && (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total Words", value: d.stats.total_words.toLocaleString(), gradient: "from-grad-purple to-grad-pink" },
              { label: "Speakers", value: String(d.stats.total_speakers), gradient: "from-grad-teal to-grad-purple" },
              { label: "Action Items", value: String(d.stats.total_actions), gradient: "from-grad-orange to-grad-pink" },
              { label: "Participants", value: String(d.stats.participants), gradient: "from-grad-teal to-grad-orange" },
            ].map((m) => (
              <div key={m.label} className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg", m.gradient)}>
                <p className="text-sm/none font-medium text-white/80">{m.label}</p>
                <p className="mt-3 text-3xl font-semibold tracking-tight">{m.value}</p>
              </div>
            ))}
          </div>
          <Card className="border-border bg-card">
            <CardContent className="grid gap-4 pt-6 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-semibold text-grad-purple">Summary</p>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{d.summary}</p>
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold text-grad-teal">Decisions Made</p>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{d.decisions}</p>
              </div>
            </CardContent>
          </Card>

          <Button
            variant="secondary"
            className="w-full"
            onClick={() => window.open(`${API}/api/reports/${encodeURIComponent(d.meeting_name)}/download`)}
          >
            <Download className="size-4" />
            Download Report
          </Button>
        </div>
      )}
    </div>
  )
}