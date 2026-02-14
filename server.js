const express = require('express');
const { scrapeQueue } = require('./queue');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// POST /scrape - Add a URL to the scraping queue
app.post('/scrape', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        const job = await scrapeQueue.add('scrape-job', { url });
        res.json({ jobId: job.id, status: 'queued' });
    } catch (error) {
        console.error('Error adding job to queue:', error);
        res.status(500).json({ error: 'Failed to queue job' });
    }
});

// POST /search - Search Google for a query and scrape the first result
app.post('/search', async (req, res) => {
    const { query } = req.body;

    if (!query) {
        return res.status(400).json({ error: 'Query is required' });
    }

    try {
        const job = await scrapeQueue.add('search-job', { query });
        res.json({ jobId: job.id, status: 'queued' });
    } catch (error) {
        console.error('Error adding search job to queue:', error);
        res.status(500).json({ error: 'Failed to queue search job' });
    }
});

// GET /job/:id - Check the status and result of a job
app.get('/job/:id', async (req, res) => {
    const jobId = req.params.id;

    try {
        const job = await scrapeQueue.getJob(jobId);

        if (!job) {
            return res.status(404).json({ error: 'Job not found' });
        }

        const state = await job.getState();
        const result = job.returnvalue;
        const error = job.failedReason;

        res.json({
            id: job.id,
            state,
            result,
            error
        });
    } catch (error) {
        console.error('Error fetching job:', error);
        res.status(500).json({ error: 'Failed to fetch job status' });
    }
});

app.listen(PORT, () => {
    console.log(`Scraper API listening on port ${PORT}`);
});
