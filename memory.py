import chromadb
from chromadb.utils import embedding_functions
from datetime import datetime

client = chromadb.PersistentClient(path="./meeting_memory")

emb_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)

collection = client.get_or_create_collection(
    name="meetings",
    embedding_function=emb_fn
)

def save_meeting(meeting_id, summary, actions, decisions, questions):
    full_text = f"""SUMMARY:\n{summary}\n\nACTIONS:\n{actions}\n\nDECISIONS:\n{decisions}\n\nOPEN QUESTIONS:\n{questions}"""
    collection.add(
        documents=[full_text],
        ids=[meeting_id],
        metadatas=[{"date": datetime.now().strftime("%Y-%m-%d %H:%M"), "id": meeting_id}]
    )
    print(f"Meeting saved to memory: {meeting_id}")

def search_memory(query, n_results=3):
    results = collection.query(
        query_texts=[query],
        n_results=min(n_results, collection.count())
    )
    if not results["documents"][0]:
        return "No relevant past meetings found."
    output = []
    for doc, meta in zip(results["documents"][0], results["metadatas"][0]):
        output.append(f"--- Meeting: {meta['id']} ({meta['date']}) ---\n{doc[:500]}...")
    return "\n\n".join(output)