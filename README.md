# Repo Radar

A GitHub repository explorer built with vanilla JavaScript and the GitHub REST API. Search, filter by language, sort, and paginate results.

## Features

- 🔎 Full-text repository search via GitHub's search API
- 🧪 Language filter and sort by stars, forks, or recent activity
- 📄 Pagination with next/previous controls
- 🏷️ Topics, star/fork counts, and last-updated dates
- 🔑 Optional personal access token field for a higher rate limit (stored only in `localStorage`)
- ⚠️ Clear error handling for API rate limits

## Run locally

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

Unauthenticated search is limited to 10 requests/minute by GitHub; add a token in the UI if you hit the limit.

## License

MIT © Tejas Garad
