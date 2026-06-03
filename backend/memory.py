import chromadb
import ollama
import uuid


client = chromadb.PersistentClient(
    path="vector_store"
)

collection = client.get_or_create_collection(
    name="research_docs"
)


def get_embedding(text):

    response = ollama.embeddings(
        model="nomic-embed-text",
        prompt=text[:2000]
    )

    return response["embedding"]


def store_documents(documents):

    for doc in documents:

        embedding = get_embedding(doc)

        collection.add(
            ids=[str(uuid.uuid4())],
            embeddings=[embedding],
            documents=[doc]
        )


def retrieve_relevant(
    query,
    n_results=3
):

    query_embedding = get_embedding(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )

    return results["documents"][0]