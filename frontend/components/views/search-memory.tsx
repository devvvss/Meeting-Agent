"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const API = "http://localhost:8000"

type SearchResult = { meeting: string; snippet: string; tag?: string }

const tagColor: Record<string, string> = {
  Decision: "bg-grad-purple/20 text-grad-purple",
  "Action Item": "bg-grad-orange/20 text-grad-orange",
  Discussion: "bg-grad-teal/20 text-grad-teal",
}

export function SearchMemory() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search() {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })
      const data = await res.json()
      // backend returns a string; wrap it nicely
      setResults([{ meeting: "Memory search", snippet: data.results, tag: "Discussion" }])
    } catch {
      setError("Couldn't reach the backend.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-xl font-semibold">Search memory</h2>
        <p className="text-sm text-muted-foreground">Search across every meeting your team has processed.</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Search decisions, action items, topics…"
            className="h-12 pl-11 text-base" />
        </div>
        <Button onClick={search} disabled={loading || !query.trim()}
          className="h-12 bg-gradient-to-r from-grad-purple to-grad-pink text-white hover:opacity-90">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
        </Button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {results && (
        <div className="grid gap-3">
          {results.map((r, i) => (
            <Card key={i} className="border-border bg-card transition-colors hover:border-grad-purple/40">
              <CardContent className="flex flex-col gap-2 py-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-foreground">{r.meeting}</span>
                  {r.tag && (
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", tagColor[r.tag] ?? "bg-secondary text-muted-foreground")}>
                      {r.tag}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{r.snippet}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
