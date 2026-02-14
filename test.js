const http = require('http');

const API_URL = 'http://localhost:3000';
const SCRAPE_URL = 'https://example.com';

async function scrape() {
    console.log(`Requesting scrape for: ${SCRAPE_URL}`);

    const postData = JSON.stringify({ url: SCRAPE_URL });

    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/scrape',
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
                console.log(`Job queued with ID: ${response.jobId}`);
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
                    console.log('Job Completed!');
                    console.log('Result:', response.result);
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

scrape();
