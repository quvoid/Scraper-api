# Scraper API (Industrial Grade)

A robust, stealthy, and high-quality web scraper microservice using Puppeteer, BullMQ, and Express. Optimized for news extraction with Google News search simulation.

## 🚀 Key Features

-   **Human-Like Search**: Simulates a user navigating Google -> Typing Query -> Clicking "News" -> Clicking Result.
-   **Stealth Mode**: Rotates User-Agents, hides webdriver, and behaves like a real browser to avoid 403/429 blocks.
-   **High Quality Extraction**: Uses `@mozilla/readability` and `jsdom` to return clean, parsed news content (not just raw text).
-   **Performance**: Blocks images, fonts, and media to minimize bandwidth and maximize speed.
-   **Reliable**: Strict 30s timeouts and graceful error handling.

## 🛠️ Quick Start (Lite Mode)

Run the all-in-one server (API + Worker) without needing Redis:

```bash
npm install
node server_lite.js
```

Server starts on **port 3001**.

## 📡 API Endpoints

### 1. Search & Scrape (Recommended)
Performs the human-like Google News search flow.

**POST** `/search`
```json
{
    "query": "Your Search Keyword"
}
```

**Example:**
```bash
curl -X POST -H "Content-Type: application/json" -d '{"query": "Latest Tech Trends 2025"}' http://localhost:3001/search
```

### 2. Scrape Direct URL
Scrapes a specific URL using Readability.

**POST** `/scrape`
```json
{
    "url": "https://example.com/article"
}
```

### 3. Check Job Status
**GET** `/job/:id`

Returns:
```json
{
    "id": "1",
    "state": "completed",
    "result": {
        "title": "Article Title",
        "content": "<div>HTML Content...</div>",
        "textContent": "Clean text...",
        "excerpt": "Summary...",
        "siteName": "Publisher Name",
        "sourceUrl": "..."
    }
}
```

## 🧪 Testing

Run the included test scripts to verify functionality:

```bash
# Test the Search Flow (Google -> News -> Result)
node test_search.js "Your Custom Query"

# Test Direct Scraping (example.com)
node test.js
```

## 📦 Dependencies
- `puppeteer`, `puppeteer-extra`, `puppeteer-extra-plugin-stealth`
- `jsdom`, `@mozilla/readability`
- `express`, `bullmq`
