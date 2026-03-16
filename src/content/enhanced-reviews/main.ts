import { createApp } from 'vue'
import App from './App.vue'

waitForBody().then(() => {
    const modalObserver = new MutationObserver(() => {
        const isReviewsPopup = window.location.pathname.endsWith('/opiniones');
        if (!isReviewsPopup) return;

        const modal = document.querySelector('#modal__content') as HTMLElement;
        if (!modal) return;

        const firstInnerDiv = modal.querySelector(':scope > div');
        if (!firstInnerDiv) return;

        const secondInnerDiv = firstInnerDiv.querySelector(':scope > div');
        if (!secondInnerDiv) return;

        const isNewUIalreadyInjected = secondInnerDiv.querySelector('#py-enhanced-reviews');
        if (isNewUIalreadyInjected) return;

        const container = document.createElement('div');
        container.id = 'py-enhanced-reviews';

        secondInnerDiv.prepend(container);

        createApp(App).mount(container);
    });

    modalObserver.observe(document.body, { childList: true, subtree: true });
});

function waitForBody(): Promise<HTMLElement> {
    return new Promise(resolve => {
        if (document.body) return resolve(document.body as HTMLBodyElement)

        const bodyObserver = new MutationObserver(() => {
            console.log('ABOUT TO DETECT DOCUMENT BODY Existance');

            if (document.body) {
                console.log('DOCUMENT BODY DETECTED !!!');
                bodyObserver.disconnect();
                resolve(document.body as HTMLBodyElement);
            }
        });

        bodyObserver.observe(document.documentElement, { childList: true });
    })
}