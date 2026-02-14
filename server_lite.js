const express = require('express');
const { scrapePage, searchAndScrape } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// ── In-Memory Queue Implementation ───────────────────────────────────
// Since we don't have Redis, we'll store jobs in memory.
// WARNING: Jobs are lost if the server restarts.

const jobs = new Map();
const queue = [];
let jobIdCounter = 1;
let isProcessing = false;

// Helper to create a job
function createJob(type, data) {
    const id = jobIdCounter.toString();
    jobIdCounter++;
    const job = {
        id,
        type,
        data,
        state: 'queued', // queued, active, completed, failed
        result: null,
        error: null,
        timestamp: Date.now()
    };
    jobs.set(id, job);
    queue.push(id);
    processQueue(); // Trigger processing
    return job;
}

// ── Worker Logic (In-Process) ────────────────────────────────────────
async function processQueue() {
    if (isProcessing) return;
    if (queue.length === 0) return;

    isProcessing = true;
    const jobId = queue.shift();
    const job = jobs.get(jobId);

    if (!job) {
        isProcessing = false;
        return;
    }

    job.state = 'active';
    console.log(`[Worker] Processing job ${job.id} (${job.type})...`);

    try {
        let result;
        if (job.type === 'scrape-job') {
            result = await scrapePage(job.data.url);
        } else if (job.type === 'search-job') {
            result = await searchAndScrape(job.data.query);
        }

        // Check if result contains an error property (from graceful handling)
        if (result && result.error) {
            throw new Error(result.error);
        }

        job.result = result;
        job.state = 'completed';
        console.log(`[Worker] Job ${job.id} completed.`);
    } catch (error) {
        console.error(`[Worker] Job ${job.id} failed:`, error.message);
        job.error = error.message;
        job.state = 'failed';
    } finally {
        isProcessing = false;
        // Process next job if any
        setImmediate(processQueue);
    }
}

// ── API Endpoints ────────────────────────────────────────────────────

// POST /scrape
app.post('/scrape', (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const job = createJob('scrape-job', { url });
    res.json({ jobId: job.id, status: 'queued' });
});

// POST /search
app.post('/search', (req, res) => {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    const job = createJob('search-job', { query });
    res.json({ jobId: job.id, status: 'queued' });
});

// GET /job/:id
app.get('/job/:id', (req, res) => {
    const { id } = req.params;
    const job = jobs.get(id);

    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }

    res.json({
        id: job.id,
        state: job.state,
        result: job.result,
        error: job.error
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Scraper API (Lite Mode) listening on port ${PORT}`);
    console.log(`   - In-memory queue active (No Redis required)`);
    console.log(`   - Worker running in background`);
});
