// Everything that depends on PedidosYa's own markup.
import { parsePrice } from './price';

export interface Product {
    /** Same name, description and price: the same product, even if listed in several categories. */
    key: string;
    price: number | null;
    categoryIndex: number;
    /** The site's own card, detached if the site unloads its category. */
    original: HTMLElement;
    /** Our copy of the card, along with its grid cell. */
    cell: HTMLElement;
}

export interface Category {
    /** Our copy of the category, title included. */
    element: HTMLElement;
    /** Where the product cells go inside `element`. */
    grid: HTMLElement;
    products: Product[];
}

export interface Menu {
    categories: Category[];
    failedCategories: number;
}

const CARD = '[role="article"]';
/** Reserves the height of a category, whether or not it is rendered yet. */
const PLACEHOLDER = '[style*="min-height"]';

const POLL_MS = 50;
const CATEGORY_TIMEOUT_MS = 3000;
/** After this many failures in a row, stop waiting and take only what is already rendered. */
const MAX_CONSECUTIVE_FAILURES = 3;

export const findMenu = () => document.querySelector<HTMLElement>(`#main-content:has(${CARD})`);

export const isCategoryTab = (target: Element) =>
    target.closest(':is(#menu-sections, #fixed_header) [role="radio"]') !== null;

export const isSiteSearch = (target: Element) => target.matches('input[role="searchbox"]');

/** The icon next to the site's search, which may clear it without an input event. */
export const isSiteSearchIcon = (target: Element) =>
    target.closest('input[role="searchbox"] ~ * [role="button"]') !== null;

/** Looks up the menu's category blocks on the page, rendered or not. Only reads the DOM. */
const findCategories = (main: HTMLElement) =>
    main.querySelectorAll<HTMLElement>(`:scope > :has(${PLACEHOLDER}, ${CARD})`);

const findCards = (category: HTMLElement) => Array.from(category.querySelectorAll<HTMLElement>(CARD));

/** The price actually paid: the site marks the crossed-out original price as aria-hidden. */
function getPrice(card: HTMLElement): number | null {
    const current = Array.from(card.querySelectorAll('[id="price"] span:not([aria-hidden="true"])'))
        .find(span => span.childElementCount === 0 && /\d/.test(span.textContent ?? ''));

    return parsePrice(current?.textContent ?? '');
}

const getKey = (card: HTMLElement) =>
    JSON.stringify([card.getAttribute('aria-label'), card.getAttribute('aria-description'), getPrice(card)]);

/** The site renders a category only once it is scrolled into view. */
async function renderCategory(category: HTMLElement): Promise<HTMLElement[]> {
    const deadline = Date.now() + CATEGORY_TIMEOUT_MS;
    let previousCount = 0;

    while (category.isConnected && Date.now() < deadline) {
        category.scrollIntoView({ behavior: 'instant', block: 'start' });
        await new Promise(resolve => setTimeout(resolve, POLL_MS));

        const { length } = findCards(category);
        if (length > 0 && length === previousCount) break;
        previousCount = length;
    }

    return findCards(category);
}

function copyCategory(category: HTMLElement, categoryIndex: number): Category {
    const element = category.cloneNode(true) as HTMLElement;

    element.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
    element.querySelectorAll<HTMLElement>(PLACEHOLDER).forEach(child => { child.style.minHeight = ''; });

    // Images still pending in the site's lazy loader would never load in a copy.
    element.querySelectorAll<HTMLElement>('[data-src], [data-srcset]').forEach(image => {
        if (image instanceof HTMLImageElement) image.loading = 'lazy';
        if (image.dataset.srcset) image.setAttribute('srcset', image.dataset.srcset);
        if (image.dataset.src) image.setAttribute('src', image.dataset.src);
        image.classList.remove('lazyload', 'lazyloading');
    });

    const cells = findCards(element).map(card => card.parentElement!);
    const grid = cells[0].parentElement!;
    cells.forEach(cell => cell.remove());

    const products = findCards(category).map((original, index) => ({
        key: getKey(original),
        price: getPrice(original),
        categoryIndex,
        original,
        cell: cells[index],
    }));

    return { element, grid, products };
}

export async function loadMenu(main: HTMLElement): Promise<Menu> {
    const menu: Menu = { categories: [], failedCategories: 0 };
    let consecutiveFailures = 0;

    for (let index = 0; main.isConnected; index++) {
        // Looked up every time, since the site may replace its elements while we scroll.
        const category = findCategories(main)[index];
        if (!category) break;

        if (consecutiveFailures < MAX_CONSECUTIVE_FAILURES) await renderCategory(category);

        if (findCards(category).length === 0) {
            menu.failedCategories++;
            consecutiveFailures++;
            continue;
        }

        // Copied right away, since the site may unload the category once it is scrolled past.
        menu.categories.push(copyCategory(category, index));
        consecutiveFailures = 0;
    }

    return menu;
}

/** The site's card for a product, if it is still rendered. */
export const getLiveCard = ({ original, key }: Product) =>
    original.isConnected && getKey(original) === key ? original : undefined;

/** Scrolls to the product's category so the site renders its card again. */
export async function reloadCard(main: HTMLElement, product: Product): Promise<HTMLElement | undefined> {
    const category = findCategories(main)[product.categoryIndex];
    const cards = category ? await renderCategory(category) : [];

    return cards.find(card => getKey(card) === product.key);
}
