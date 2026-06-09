export type Status = "todo" | "in-progress" | "done"

export type ActionItem = {
  id: string
  task: string
  owner: string
  deadline: string
  status: Status
}

export type Speaker = {
  name: string
  words: number
  color: string
}

export type ScoreCategory = {
  label: string
  score: number
  description: string
}

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
}

export type SearchResult = {
  id: string
  meeting: string
  date: string
  snippet: string
  tag: string
}

export const teamMembers = [
  "Sasha Liu",
  "Marcus Bell",
  "Priya Nadar",
  "Diego Romero",
  "Hana Okafor",
]

export const metrics = [
  {
    label: "Total Words",
    value: "12,480",
    delta: "+8.2%",
    gradient: "from-grad-purple to-grad-pink",
  },
  {
    label: "Speakers",
    value: "5",
    delta: "Active",
    gradient: "from-grad-teal to-grad-purple",
  },
  {
    label: "Action Items",
    value: "9",
    delta: "3 due soon",
    gradient: "from-grad-orange to-grad-pink",
  },
  {
    label: "Participants",
    value: "7",
    delta: "2 remote",
    gradient: "from-grad-teal to-grad-orange",
  },
]

export const speakers: Speaker[] = [
  { name: "Sasha Liu", words: 4120, color: "from-grad-purple to-grad-pink" },
  { name: "Marcus Bell", words: 3240, color: "from-grad-teal to-grad-purple" },
  { name: "Priya Nadar", words: 2510, color: "from-grad-orange to-grad-pink" },
  { name: "Diego Romero", words: 1680, color: "from-grad-teal to-grad-orange" },
  { name: "Hana Okafor", words: 930, color: "from-grad-pink to-grad-purple" },
]

export const actionItems: ActionItem[] = [
  {
    id: "a1",
    task: "Finalize Q3 roadmap deck and share with leadership",
    owner: "Sasha Liu",
    deadline: "2026-06-14",
    status: "in-progress",
  },
  {
    id: "a2",
    task: "Set up analytics tracking for the new onboarding flow",
    owner: "Marcus Bell",
    deadline: "2026-06-12",
    status: "todo",
  },
  {
    id: "a3",
    task: "Draft pricing experiment proposal",
    owner: "Priya Nadar",
    deadline: "2026-06-18",
    status: "todo",
  },
  {
    id: "a4",
    task: "Migrate legacy webhook handlers to new queue",
    owner: "Diego Romero",
    deadline: "2026-06-10",
    status: "done",
  },
  {
    id: "a5",
    task: "Schedule customer interviews for retention research",
    owner: "Hana Okafor",
    deadline: "2026-06-20",
    status: "in-progress",
  },
]

export const scoreBreakdown: ScoreCategory[] = [
  {
    label: "Engagement",
    score: 92,
    description: "Balanced participation across speakers",
  },
  {
    label: "Clarity",
    score: 84,
    description: "Clear decisions and next steps",
  },
  {
    label: "Action Density",
    score: 78,
    description: "Action items per discussion topic",
  },
  {
    label: "Focus",
    score: 71,
    description: "Time spent on agenda vs. tangents",
  },
]

export const recipients = [
  { name: "Sasha Liu", email: "sasha@acme.co", checked: true },
  { name: "Marcus Bell", email: "marcus@acme.co", checked: true },
  { name: "Priya Nadar", email: "priya@acme.co", checked: true },
  { name: "Diego Romero", email: "diego@acme.co", checked: false },
  { name: "Hana Okafor", email: "hana@acme.co", checked: false },
]

export const generatedEmail = {
  subject: "Recap & Next Steps — Q3 Planning Sync",
  body: `Hi team,

Thanks for a focused Q3 planning sync. Here's a quick recap of what we aligned on and the next steps.

Key decisions:
• Lock the Q3 roadmap around onboarding, retention, and pricing experiments.
• Prioritize the new onboarding flow for the upcoming sprint.

Action items:
• Sasha — finalize the roadmap deck for leadership (Jun 14).
• Marcus — set up analytics tracking for onboarding (Jun 12).
• Priya — draft the pricing experiment proposal (Jun 18).

Meeting score: 81/100 — strong engagement, room to tighten focus.

Let me know if I missed anything. Recording and full transcript are attached.

Best,
MeetingIQ`,
}

export const initialChat: ChatMessage[] = [
  {
    id: "c1",
    role: "assistant",
    text: "Hi! I analyzed your Q3 Planning Sync. Ask me anything about decisions, owners, or what was discussed.",
  },
  {
    id: "c2",
    role: "user",
    text: "Who owns the pricing work and when is it due?",
  },
  {
    id: "c3",
    role: "assistant",
    text: "Priya Nadar owns the pricing experiment proposal. It's due June 18. She mentioned wanting design input before the draft.",
  },
]

export const searchResults: SearchResult[] = [
  {
    id: "s1",
    meeting: "Q3 Planning Sync",
    date: "Jun 9, 2026",
    snippet:
      "...we agreed the onboarding flow is the top priority for the next sprint, with analytics tracking as a dependency...",
    tag: "Decision",
  },
  {
    id: "s2",
    meeting: "Retention Deep Dive",
    date: "Jun 2, 2026",
    snippet:
      "...Hana proposed scheduling 6 customer interviews to validate the churn hypothesis before building...",
    tag: "Action Item",
  },
  {
    id: "s3",
    meeting: "Pricing Workshop",
    date: "May 28, 2026",
    snippet:
      "...the team discussed value-based tiers and the impact on enterprise contracts and expansion revenue...",
    tag: "Discussion",
  },
]
