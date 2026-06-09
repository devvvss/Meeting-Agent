from agents import summarize, extract_actions, extract_decisions, extract_questions
from memory import save_meeting, search_memory
from datetime import datetime
import os

def process_transcript(transcript_path, meeting_name=None):
    with open(transcript_path, "r") as f:
        transcript = f.read()

    if not meeting_name:
        meeting_name = f"meeting_{datetime.now().strftime('%Y%m%d_%H%M')}"

    print(f"\n Processing: {meeting_name}")
    print("=" * 50)

    print("\n[1/4] Summarizing...")
    summary = summarize(transcript)

    print("[2/4] Extracting action items...")
    actions = extract_actions(transcript)

    print("[3/4] Identifying decisions...")
    decisions = extract_decisions(transcript)

    print("[4/4] Finding open questions...")
    questions = extract_questions(transcript)

    save_meeting(meeting_name, summary, actions, decisions, questions)

    report = f"""# Meeting Report: {meeting_name}
Generated: {datetime.now().strftime("%Y-%m-%d %H:%M")}

---

## Summary
{summary}

---

## Action Items
{actions}

---

## Decisions Made
{decisions}

---

## Open Questions
{questions}
"""

    output_path = f"reports/{meeting_name}.md"
    os.makedirs("reports", exist_ok=True)
    with open(output_path, "w") as f:
        f.write(report)

    print(f"\n Report saved to: {output_path}")
    return report

if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python main.py  [meeting_name]")
    else:
        path = sys.argv[1]
        name = sys.argv[2] if len(sys.argv) > 2 else None
        report = process_transcript(path, name)
        print("\n" + report)