const { Queue } = require('bullmq');

// Create a new queue instance
// Ensure Redis is running locally on default port 6379
const connection = {
  host: '127.0.0.1',
  port: 6379
};

const scrapeQueue = new Queue('scrape-queue', { connection });

module.exports = { scrapeQueue, connection };
