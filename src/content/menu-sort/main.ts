import { createApp, type App as VueApp } from 'vue'
import App from './App.vue'
import { findMenu } from './siteMenu'

let current: { app: VueApp, host: HTMLElement, main: HTMLElement } | null = null;

// `document` is observed because the body does not exist yet at document_start.
new MutationObserver(syncWithMenu).observe(document, { childList: true, subtree: true });

function syncWithMenu() {
    // The site is a SPA: drop our UI once the menu it belongs to is gone.
    if (current && !(current.host.isConnected && current.main.isConnected)) {
        current.app.unmount();
        current.host.remove();
        current = null;
    }

    if (current) return;

    const main = findMenu();
    if (!main) return;

    const host = document.createElement('div');
    host.id = 'py-menu-sort';
    main.before(host);

    const app = createApp(App, { host, main });
    app.mount(host);
    current = { app, host, main };
}
