from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv

load_dotenv()

llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.2)

def run_agent(system_prompt, transcript):
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{transcript}")
    ])
    chain = prompt | llm
    result = chain.invoke({"transcript": transcript})
    return result.content

def summarize(transcript):
    return run_agent(
        """You are an expert meeting summarizer.
Given a meeting transcript, produce:
- A 3-5 sentence TL;DR summary
- 5-7 key discussion points as bullet points
Be concise and factual. No fluff.""",
        transcript
    )

def extract_actions(transcript):
    return run_agent(
        """You are an action item extractor.
Given a meeting transcript, extract every action item mentioned.
For each action item output:
- Task: what needs to be done
- Owner: who is responsible (use "Unassigned" if unclear)
- Deadline: if mentioned, else "Not specified"
Format as a clean numbered list.""",
        transcript
    )

def extract_decisions(transcript):
    return run_agent(
        """You are a decisions analyst.
Given a meeting transcript, extract every decision that was made or agreed upon.
Format as a numbered list. Be specific and direct.
If no decisions were made, say "No explicit decisions recorded." """,
        transcript
    )

def extract_questions(transcript):
    return run_agent(
        """You are a meeting analyst.
Given a meeting transcript, identify all open questions,
unresolved issues, or topics that need follow-up.
Format as a numbered list with context for each question.""",
        transcript
    )