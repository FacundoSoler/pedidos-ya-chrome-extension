chrome.webRequest.onCompleted.addListener(
    (details) => {
        console.log('REVIEWS CALL MADE !', details.url);

        if (details.initiator?.startsWith('chrome-extension://')) return; // we ignore our own http calls as to not intercept them.

        startPagination(details.url, details.tabId);
    },
    {
        urls: [
            "https://www.pedidosya.com.ar/v1/partners/*/reviews*",
            "https://www.pedidosya.com.bo/v1/partners/*/reviews*"
        ],
        types: ["xmlhttprequest"]
    }
);

const activeRuns = new Map();

async function startPagination(url, tabId) {
    const startUrl = new URL(url);

    const key = acquirePaginationLock(startUrl.pathname, tabId);
    if (!key) return; // a previous pagination run is still running for this restaurant's reviews
    
    let page = 1
    let delayMs = 250;
    const throttlePreventionDelay = ms => new Promise(resolve => setTimeout(resolve, ms));

    chrome.tabs.sendMessage(tabId, { type: "REVIEWS_CLEAR" })

    try {
        while (true) {
            await throttlePreventionDelay(delayMs);

            startUrl.searchParams.set('page', String(page));

            const res = await fetch(startUrl.href);
            if (!res.ok) {
                if (res.status === 429) {
                    delayMs = Math.min(delayMs * 2, 3000);
                    continue;
                }

                console.error(`Reviews unable to be retrieved for this restaurant: ${res.status} Message: ${res.statusText}`);
                break;
            }

            delayMs = 250;
            const data = await res.json();
            if (!data.reviews || data.reviews.length === 0) {
                break;
            }

            chrome.tabs.sendMessage(tabId, { type: "REVIEWS_DATA_FROM_BACKGROUND", data: data });

            console.log('Fetched page: ', page);
            page++;
        }
    } catch (err) {
        console.error('Pagination failed', err);
    } finally {
        activeRuns.delete(key);
    }
}

function acquirePaginationLock(urlPathname, tabId) {
    const key = `${tabId}:${urlPathname}`;
    if (activeRuns.has(key)) return null;
    activeRuns.set(key, true);

    return key;
}