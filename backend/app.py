from flask import Flask, request, jsonify
from flask_cors import CORS

from search import search_web
from scraper import scrape_page
from memory import (
    store_documents,
    retrieve_relevant
)
from report_generator import (
    generate_report
)

app = Flask(__name__)

CORS(app)


@app.route("/api/chat", methods=["POST"])
def chat():

    data = request.get_json()

    query = data.get("message")

    print(f"\nResearch Topic: {query}")

    results = search_web(
        query,
        max_results=5
    )

    documents = []

    for result in results:

        url = result.get("href")

        if not url:
            continue

        content = scrape_page(url)

        if content:
            documents.append(content)

    store_documents(documents)

    relevant_docs = retrieve_relevant(
        query,
        n_results=3
    )

    context = "\n\n".join(
        relevant_docs
    )

    report = generate_report(
        query,
        context
    )

    return jsonify({
        "text": report
    })


@app.route("/")
def home():

    return {
        "status": "running"
    }


if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )