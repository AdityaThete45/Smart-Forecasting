import os
import pandas as pd
from sentence_transformers import SentenceTransformer
import chromadb

# Get project root folder
BASE_DIR = os.path.dirname(os.path.dirname(__file__))

# Dataset path
DATA_PATH = os.path.join(BASE_DIR, "data", "Dataset.csv")

# Vector store path
VECTOR_PATH = os.path.join(os.path.dirname(__file__), "vector_store")

# Load dataset
df = pd.read_csv(DATA_PATH)

def row_to_text(row):
    return (
        f"{row['Company Name']} is a {row['Industry Sector']} startup founded in {row['Year Founded']} "
        f"based in {row['Location']}. It raised INR {row['Funding Amount (INR)']} at {row['Funding Stage']} stage, "
        f"has {row['Employee Count']} employees, {row['Monthly Active Users']} monthly active users, "
        f"customer acquisition cost of {row['Customer Acquisition Cost (CAC)']}, "
        f"retention rate {row['Customer Retention Rate (%)']}%, "
        f"marketing spend INR {row['Marketing Spend (INR)']}, "
        f"ad conversion rate {row['Ad Conversion Rate (%)']}%, "
        f"and estimated revenue INR {row['Estimated Revenue (INR)']}."
    )

df["description"] = df.apply(row_to_text, axis=1)

# Load embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")
embeddings = model.encode(df["description"].tolist(), show_progress_bar=True)

# Setup vector DB
client = chromadb.PersistentClient(path=VECTOR_PATH)
collection = client.get_or_create_collection(name="food_startups")

# Add data only once
if collection.count() == 0:
    print("⏳ Adding documents to Chroma...")
    for idx, row in df.iterrows():
        collection.add(
            ids=[str(idx)],
            documents=[row["description"]],
            embeddings=[embeddings[idx].tolist()],
            metadatas=[row.to_dict()]
        )
    print("✅ Documents stored in vector_store")
else:
    print("⚡ Vector store already exists")


def retrieve_docs(query, k=3):
    query_emb = model.encode([query])
    results = collection.query(query_embeddings=query_emb.tolist(), n_results=k)
    return results["documents"], results["metadatas"]


# Function for Flask route
def get_recommendation(data):
    query = data.get("query", "")
    docs, meta = retrieve_docs(query, k=3)

    results = []
    for i in range(len(docs[0])):
        results.append({
            "company": meta[0][i]["Company Name"],
            "description": docs[0][i]
        })

    return {"results": results}
