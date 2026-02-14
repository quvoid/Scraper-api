const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');

puppeteer.use(StealthPlugin());

// ── User-Agent Rotation ──────────────────────────────────────────────
const USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
];

function getRandomUA() {
    return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

// ── Helper: launch browser & create a ready page ─────────────────────
async function createPage(browser) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    await page.setUserAgent(getRandomUA());
    return page;
}

// ── Helper: dismiss cookie / consent banners ─────────────────────────
async function dismissCookieBanners(page) {
    const selectors = [
        '[aria-label="Accept all"]',
        '[aria-label="Accept cookies"]',
        'button#L2AGLb',                       // Google "Accept All"
        'button[id="onetrust-accept-btn-handler"]',
        'button.accept-cookies',
        'button[data-testid="cookie-accept"]',
        'form[action="https://consent.google.com/save"] button', // Google consent form
    ];

    for (const sel of selectors) {
        try {
            const btn = await page.$(sel);
            if (btn) {
                await btn.click();
                await page.waitForTimeout(500);
                break;
            }
        } catch { /* ignore */ }
    }
}

// ── Scrape a direct URL ──────────────────────────────────────────────
async function scrapePage(url) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        const page = await createPage(browser);
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        await dismissCookieBanners(page);

        const data = await page.evaluate(() => ({
            title: document.title,
            content: document.body.innerText,
            html: document.documentElement.outerHTML,
        }));

        return data;
    } catch (error) {
        console.error(`Error scraping ${url}:`, error);
        throw error;
    } finally {
        if (browser) await browser.close();
    }
}

// ── Search DuckDuckGo → Scrape first result ──────────────────────────
async function searchAndScrape(query) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        const page = await createPage(browser);

        // Switch to DuckDuckGo HTML (easier to scrape, less blocking)
        const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
        console.log(`[search] Navigating to: ${searchUrl}`);

        await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 60000 });

        // 3. Extract the first organic result link using DDG HTML selector
        // The result title link in DDG HTML is usually <a class="result__a" href="...">
        const firstResultUrl = await page.evaluate(() => {
            const link = document.querySelector('.result__a');
            return link ? link.href : null;
        });

        if (!firstResultUrl) {
            // Take screenshot for debugging
            const screenshotPath = `debug_failure_${Date.now()}.png`;
            await page.screenshot({ path: screenshotPath });
            console.log(`[debug] Screenshot saved to ${screenshotPath}`);
            const content = await page.content();
            console.log(`[debug] Page Content Length: ${content.length}`);
            throw new Error('No search results found for query: ' + query);
        }

        console.log(`[search] First result: ${firstResultUrl}`);

        // 4. Navigate to the first result
        await page.goto(firstResultUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        await dismissCookieBanners(page);

        // 5. Extract content
        const data = await page.evaluate(() => ({
            url: window.location.href,
            title: document.title,
            content: document.body.innerText,
            html: document.documentElement.outerHTML,
        }));

        data.query = query;
        data.sourceUrl = firstResultUrl;
        return data;

    } catch (error) {
        console.error(`Error in searchAndScrape("${query}"):`, error);
        throw error;
    } finally {
        if (browser) await browser.close();
    }
}

module.exports = { scrapePage, searchAndScrape };
