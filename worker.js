const { Worker } = require('bullmq');
const { connection } = require('./queue');
const { scrapePage, searchAndScrape } = require('./scraper');

console.log('Starting scraper worker...');

const worker = new Worker('scrape-queue', async (job) => {
    console.log(`Processing job ${job.id} (${job.name})`);

    try {
        let data;

        if (job.name === 'search-job') {
            // Google search → scrape first result
            console.log(`  Query: "${job.data.query}"`);
            data = await searchAndScrape(job.data.query);
        } else {
            // Direct URL scrape
            console.log(`  URL: ${job.data.url}`);
            data = await scrapePage(job.data.url);
        }

        console.log(`Job ${job.id} completed successfully.`);
        return data;
    } catch (error) {
        console.error(`Job ${job.id} failed:`, error);
        throw error;
    }
}, { connection });

worker.on('completed', job => {
    console.log(`Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
    console.log(`Job ${job.id} has failed with ${err.message}`);
});
