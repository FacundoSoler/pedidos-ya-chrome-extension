import { appState } from './enhanced-reviews/store'
import './enhanced-reviews/main.ts'
import './menu-sort/main.ts'
import './content.css'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "GET_INFO") {
        console.log(`payload is: ${ message.payload.testProperty } `)
        sendResponse({ result: "CONTENT SCRIPT MESSAGE TEST OK !" })
    }

    if (message.type === "REVIEWS_CLEAR") {
        console.log('Clearing reviews data in content script');
        appState.backgroundData = [];
    }

    if (message.type === "REVIEWS_DATA_FROM_BACKGROUND") {
        console.log('Reviews data from Background', message.data);
        appState.backgroundData.push(...message.data.reviews);
    }

    if (message.type === "GET_LOCATION_URL") {
        sendResponse({ result: window.location.href });
    }
})