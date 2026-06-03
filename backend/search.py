from ddgs import DDGS


def search_web(query, max_results=5):

    search_query = f"{query} research paper arxiv"

    with DDGS() as ddgs:
        results = list(
            ddgs.text(
                search_query,
                max_results=max_results
            )
        )

    return results


if __name__ == "__main__":

    query = input("Enter a topic: ")

    results = search_web(query)

    print("\n=== SEARCH RESULTS ===\n")

    for i, result in enumerate(results, 1):

        print(f"{i}. {result.get('title')}")
        print(result.get('href'))
        print(result.get('body'))
        print("-" * 80)