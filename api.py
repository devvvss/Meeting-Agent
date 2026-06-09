from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from agents import summarize, extract_actions, extract_decisions, extract_questions
from memory import save_meeting, search_memory
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
from datetime import datetime
from collections import Counter
import re, os, time

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_speaker_stats(transcript):
    lines = transcript.strip().split("\n")
    speaker_words = Counter()
    for line in lines:
        match = re.match(r"^([A-Za-z]+):", line)
        if match:
            speaker = match.group(1)
            speaker_words[speaker] += len(line.split())
    return dict(speaker_words)

def parse_action_items(actions_text):
    items = []
    lines = actions_text.strip().split("\n")
    current = {}
    for line in lines:
        line = line.strip()
        if re.match(r"^\d+\.", line):
            if current:
                items.append(current)
            current = {"task": "", "owner": "Unassigned", "deadline": "Not specified"}
        elif line.startswith("Task:"):
            current["task"] = line.replace("Task:", "").strip()
        elif line.startswith("Owner:"):
            current["owner"] = line.replace("Owner:", "").strip()
        elif line.startswith("Deadline:"):
            current["deadline"] = line.replace("Deadline:", "").strip()
    if current:
        items.append(current)
    return items

@app.get("/")
def root():
    return {"status": "MeetingIQ API running"}

@app.post("/analyse")
async def analyse(file: UploadFile = File(...), meeting_name: str = Form("")):
    transcript = (await file.read()).decode("utf-8")
    if not meeting_name:
        meeting_name = f"meeting_{datetime.now().strftime('%Y%m%d_%H%M')}"

    summary = summarize(transcript)
    time.sleep(3)
    actions = extract_actions(transcript)
    time.sleep(3)
    decisions = extract_decisions(transcript)
    time.sleep(3)
    questions = extract_questions(transcript)

    speaker_words = get_speaker_stats(transcript)
    parsed_actions = parse_action_items(actions)
    total_words = sum(speaker_words.values())

    save_meeting(meeting_name, summary, actions, decisions, questions)

    os.makedirs("reports", exist_ok=True)
    report = f"# {meeting_name}\n\n## Summary\n{summary}\n\n## Actions\n{actions}\n\n## Decisions\n{decisions}\n\n## Open Questions\n{questions}"
    with open(f"reports/{meeting_name}.md", "w") as f:
        f.write(report)

    return {
        "meeting_name": meeting_name,
        "summary": summary,
        "actions": actions,
        "decisions": decisions,
        "questions": questions,
        "speaker_words": speaker_words,
        "speaker_lines": speaker_words,
        "action_items": parsed_actions,
        "stats": {
            "total_words": total_words,
            "total_speakers": len(speaker_words),
            "total_actions": len(parsed_actions),
            "participants": len(speaker_words),
        },
        "report": report
    }

@app.post("/chat")
async def chat(question: str = Form(...), transcript: str = Form(...),
               summary: str = Form(...), actions: str = Form(...), decisions: str = Form(...)):
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.3)
    context = f"Transcript:\n{transcript}\n\nSummary:\n{summary}\n\nActions:\n{actions}\n\nDecisions:\n{decisions}"
    prompt = ChatPromptTemplate.from_messages([
        ("system", f"You are a meeting assistant. Answer concisely.\nContext: {context}"),
        ("human", "{question}")
    ])
    answer = (prompt | llm).invoke({"question": question}).content
    return {"answer": answer}

@app.post("/score")
async def score(transcript: str = Form(...), summary: str = Form(...),
                actions: str = Form(...), decisions: str = Form(...), speaker_words: str = Form(...)):
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.1)
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a meeting effectiveness analyst.
Score this meeting from 0-100 based on:
- Clarity of decisions made (25 pts)
- Number and quality of action items with owners (25 pts)
- Participation balance among speakers (25 pts)
- Overall focus and productivity (25 pts)

Respond ONLY in this exact format:
SCORE: <number>
BREAKDOWN:
- Decisions: <score>/25 — <one line reason>
- Action Items: <score>/25 — <one line reason>
- Participation: <score>/25 — <one line reason>
- Focus: <score>/25 — <one line reason>
VERDICT: <two sentence overall assessment>"""),
        ("human", f"Transcript:\n{transcript}\n\nDecisions:\n{decisions}\n\nActions:\n{actions}\n\nSpeakers: {speaker_words}")
    ])
    result = (prompt | llm).invoke({}).content
    score_match = re.search(r"SCORE:\s*(\d+)", result)
    score_val = int(score_match.group(1)) if score_match else 0
    return {"score": score_val, "result": result}

@app.post("/email")
async def email(meeting_name: str = Form(...), summary: str = Form(...),
                actions: str = Form(...), decisions: str = Form(...),
                questions: str = Form(...), participants: str = Form(...)):
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.4)
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a professional business writer.
Write a concise friendly follow-up email for a meeting.
Include: brief summary, action items with owners, decisions made, open questions.
Start with a subject line like: Subject: <subject>
Keep it professional but warm."""),
        ("human", f"Meeting: {meeting_name}\nParticipants: {participants}\nSummary: {summary}\nActions: {actions}\nDecisions: {decisions}\nOpen Questions: {questions}")
    ])
    email_text = (prompt | llm).invoke({}).content
    return {"email": email_text}

@app.post("/search")
async def search(query: str = Form(...)):
    results = search_memory(query)
    return {"results": results}

@app.get("/reports")
def list_reports():
    if not os.path.exists("reports"):
        return {"reports": []}
    return {"reports": sorted(os.listdir("reports"), reverse=True)[:10]}