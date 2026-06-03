from search import search_web
from scraper import scrape_page
from memory import (
    store_documents,
    retrieve_relevant
)
from report_generator import (
    generate_report
)


def main():

    query = input(
        "Enter research topic: "
    )

    print("\nSearching...\n")

    results = search_web(
        query,
        max_results=5
    )

    documents = []

    print("Scraping articles...\n")

    for result in results:

        url = result.get("href")

        if not url:
            continue

        print(f"Scraping: {url}")

        content = scrape_page(url)

        if content:
            documents.append(content)

    print("\nStoring documents...\n")

    store_documents(documents)

    print("Retrieving relevant information...\n")

    relevant_docs = retrieve_relevant(
        query,
        n_results=3
    )

    print("\n===== RETRIEVED DOCS =====\n")

    for i, doc in enumerate(
        relevant_docs,
        start=1
    ):

        print(f"\nDOC {i}\n")
        print(doc[:500])

    context = "\n\n".join(
        relevant_docs
    )

    print("\nGenerating report...\n")

    print(
        "\nContext Length:"
    )
    print(len(context))

    report = generate_report(
        query,
        context
    )

    with open(
        "report.md",
        "w",
        encoding="utf-8"
    ) as f:

        f.write(report)

    print(
        "\nReport saved as report.md"
    )


if __name__ == "__main__":
    main()