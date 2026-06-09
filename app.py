# app.py - FastAPI backend
from fastapi.responses import FileResponse
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from agents import summarize, extract_actions, extract_decisions, extract_questions
from memory import save_meeting, search_memory
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
from datetime import datetime
from collections import Counter
import re, os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_speaker_stats(transcript):
    lines = transcript.strip().split("\n")
    speaker_words = Counter()
    speaker_lines = Counter()
    for line in lines:
        match = re.match(r"^([A-Za-z]+):", line)
        if match:
            speaker = match.group(1)
            speaker_words[speaker] += len(line.split())
            speaker_lines[speaker] += 1
    return dict(speaker_words), dict(speaker_lines)

def parse_action_items(actions_text):
    items = []
    lines = actions_text.strip().split("\n")
    current = {}
    for line in lines:
        line = line.strip()
        if re.match(r"^\d+\.", line):
            if current:
                items.append(current)
            current = {"task": "", "owner": "Unassigned", "deadline": "Not specified", "status": "Pending"}
        elif line.startswith("Task:"):
            current["task"] = line.replace("Task:", "").strip()
        elif line.startswith("Owner:"):
            current["owner"] = line.replace("Owner:", "").strip()
        elif line.startswith("Deadline:"):
            current["deadline"] = line.replace("Deadline:", "").strip()
    if current:
        items.append(current)
    return items

@app.post("/api/process")
async def process_meeting(
    file: UploadFile = File(...),
    meeting_name: str = Form("")
):
    transcript = (await file.read()).decode("utf-8")
    if not meeting_name:
        meeting_name = f"meeting_{datetime.now().strftime('%Y%m%d_%H%M')}"

    summary = summarize(transcript)
    actions = extract_actions(transcript)
    decisions = extract_decisions(transcript)
    questions = extract_questions(transcript)
    speaker_words, speaker_lines = get_speaker_stats(transcript)
    parsed_actions = parse_action_items(actions)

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
        "action_items": parsed_actions,
        "speaker_words": speaker_words,
        "speaker_lines": speaker_lines,
        "stats": {
            "total_words": sum(speaker_words.values()),
            "total_speakers": len(speaker_words),
            "total_actions": len(parsed_actions),
            "participants": len(speaker_lines),
        }
    }

@app.post("/api/chat")
async def chat(data: dict):
    transcript = data["transcript"]
    question = data["question"]
    summary = data.get("summary", "")
    actions = data.get("actions", "")
    decisions = data.get("decisions", "")

    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.3)
    context = f"Transcript:\n{transcript}\n\nSummary:\n{summary}\n\nActions:\n{actions}\n\nDecisions:\n{decisions}"
    prompt = ChatPromptTemplate.from_messages([
        ("system", f"You are a meeting assistant. Answer questions concisely.\nContext: {context}"),
        ("human", "{question}")
    ])
    answer = (prompt | llm).invoke({"question": question}).content
    return {"answer": answer}

@app.post("/api/score")
async def score(data: dict):
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.1)
    prompt = ChatPromptTemplate.from_messages([
        ("system", """Score this meeting 0-100.
SCORE: <number>
BREAKDOWN:
- Decisions: <score>/25 — <reason>
- Action Items: <score>/25 — <reason>
- Participation: <score>/25 — <reason>
- Focus: <score>/25 — <reason>
VERDICT: <two sentences>"""),
        ("human", f"Transcript:\n{data['transcript']}\nDecisions:\n{data['decisions']}\nActions:\n{data['actions']}\nSpeakers: {data['speaker_words']}")
    ])
    result = (prompt | llm).invoke({}).content
    score_match = re.search(r"SCORE:\s*(\d+)", result)
    return {"score": int(score_match.group(1)) if score_match else 0, "breakdown": result}

@app.post("/api/email")
async def generate_email(data: dict):
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.4)
    prompt = ChatPromptTemplate.from_messages([
        ("system", "Write a concise professional follow-up email with summary, action items, decisions, and open questions."),
        ("human", f"Meeting: {data['meeting_name']}\nParticipants: {', '.join(data['participants'])}\nSummary: {data['summary']}\nActions: {data['actions']}\nDecisions: {data['decisions']}\nQuestions: {data['questions']}")
    ])
    email = (prompt | llm).invoke({}).content
    return {"email": email}

@app.post("/api/search")
async def search(data: dict):
    results = search_memory(data["query"])
    return {"results": results}

@app.get("/api/reports")
async def get_reports():
    if not os.path.exists("reports"):
        return {"reports": []}
    reports = sorted(os.listdir("reports"), reverse=True)[:10]
    return {"reports": [r.replace(".md", "") for r in reports]}
@app.get("/api/reports/{meeting_name}/download")
async def download_report(meeting_name: str):
    path = f"reports/{meeting_name}.md"
    if not os.path.exists(path):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Report not found")
    return FileResponse(path, media_type="text/markdown", filename=f"{meeting_name}.md")