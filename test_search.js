const http = require('http');

const API_URL = 'http://localhost:3001';
// Get search query from command line args or default
const SEARCH_QUERY = process.argv[2] || 'latest tech trends 2025';

async function search() {
    console.log(`Requesting search for: "${SEARCH_QUERY}"`);

    const postData = JSON.stringify({ query: SEARCH_QUERY });

    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/search',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': postData.length
        }
    };

    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            const response = JSON.parse(data);
            if (response.jobId) {
                console.log(`Search Job queued with ID: ${response.jobId}`);
                pollJob(response.jobId);
            } else {
                console.error('Failed to queue job:', response);
            }
        });
    });

    req.on('error', (e) => {
        console.error(`Problem with request: ${e.message}`);
    });

    req.write(postData);
    req.end();
}

function pollJob(jobId) {
    const interval = setInterval(() => {
        http.get(`${API_URL}/job/${jobId}`, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const response = JSON.parse(data);
                console.log(`Job Status: ${response.state}`);

                if (response.state === 'completed') {
                    console.log('\n--- Search & Scrape Successful! ---');
                    if (response.result) {
                        console.log(`Source URL: ${response.result.sourceUrl}`);
                        console.log(`Page Title: ${response.result.title}`);
                        if (response.result.content) {
                            console.log(`Content Preview: ${response.result.content.substring(0, 200)}...`);
                        }
                    } else {
                        console.log('No result data returned.');
                    }
                    clearInterval(interval);
                } else if (response.state === 'failed') {
                    console.error('Job Failed:', response.error);
                    clearInterval(interval);
                }
            });
        }).on('error', (e) => {
            console.error(`Error polling job: ${e.message}`);
            clearInterval(interval);
        });
    }, 2000);
}

search();
