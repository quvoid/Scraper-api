# Scraper API

This is a microservice for scraping web pages using Puppeteer, BullMQ, and Express.

## 🚀 Quick Start (Lite Mode)

If you don't have Redis installed, use the Lite version which runs everything in one process:

```bash
node server_lite.js
```

## 🛠️ Components

-   **`server_lite.js`**: All-in-one server (API + Worker) using in-memory queue. No Redis required.
-   **`server.js`**: Production-ready API server (Requires Redis).
-   **`worker.js`**: Production-ready Worker (Requires Redis).

## 📡 API Endpoints

### 1. Scrape a URL directly
```bash
curl -X POST -H "Content-Type: application/json" -d '{"url": "https://example.com"}' http://localhost:3000/scrape
```

### 2. Search & Scrape (Google/DDG)
```bash
curl -X POST -H "Content-Type: application/json" -d '{"query": "Latest AI News"}' http://localhost:3000/search
```

### 3. Check Job Status
```bash
curl http://localhost:3000/job/:id
```
*(Replace `:id` with the ID returned from the previous step)*

## 🧪 Testing

Run the test script to verify the search flow:
```bash
node test_search.js
```
