<template>
    <fieldset class="py-sort-controls" :disabled="isLoading">
        <label>
            Ordenar por:
            <select v-model="sortOrder">
                <option value="none">Ninguno</option>
                <option value="asc">Precio: menor a mayor</option>
                <option value="desc">Precio: mayor a menor</option>
            </select>
        </label>
        <label>Precio mín: <input v-model.lazy="minPrice" inputmode="decimal" placeholder="Mín"></label>
        <label>Precio máx: <input v-model.lazy="maxPrice" inputmode="decimal" placeholder="Máx"></label>
    </fieldset>

    <div class="py-sort-results">
        <p v-if="menu?.failedCategories" class="py-sort-message">
            No se pudieron cargar {{ menu.failedCategories }} categoría/s, la lista puede estar incompleta.
            <button type="button" @click="menu = null">Reintentar</button>
        </p>
        <p v-else-if="categories.length === 0" class="py-sort-message">No hay productos en ese rango de precios.</p>

        <div ref="list" :class="{ 'py-sorted': sortOrder !== 'none' }" @click="openProduct"
            @keydown.enter.space.prevent="openProduct"></div>
    </div>

    <Teleport to="body">
        <div v-if="isLoading" class="py-sort-overlay" role="status">Cargando menú...</div>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch, watchEffect } from 'vue';
import { filterMenu, type PriceRange, type SortOrder } from './filterMenu';
import { parsePrice } from './price';
import { getLiveCard, isCategoryTab, isSiteSearch, isSiteSearchIcon, loadMenu, reloadCard, type Menu } from './siteMenu';

const props = defineProps<{ host: HTMLElement, main: HTMLElement }>();

const sortOrder = ref<SortOrder>('none');
const minPrice = ref('');
const maxPrice = ref('');
const isLoading = ref(false);
const menu = shallowRef<Menu | null>(null);
const list = ref<HTMLElement | null>(null);

const range = computed<PriceRange>(() => ({ min: parsePrice(minPrice.value), max: parsePrice(maxPrice.value) }));
const isActive = computed(() =>
    sortOrder.value !== 'none' || range.value.min !== null || range.value.max !== null
);
const categories = computed(() =>
    isActive.value && menu.value ? filterMenu(menu.value.categories, sortOrder.value, range.value) : []
);

// The original menu is only hidden through CSS, never modified, so it always comes back as it was.
// Sync, because after a reset the site's own click handler needs its menu visible right away.
watchEffect(() => {
    props.host.toggleAttribute('data-active', isActive.value && menu.value !== null && !isLoading.value);
}, { flush: 'sync' });

watch(categories, visible => {
    visible.forEach(({ grid, products }) => grid.replaceChildren(...products.map(product => product.cell)));
    list.value?.replaceChildren(...visible.map(category => category.element));
}, { flush: 'post' });

watch(() => isActive.value && !menu.value, needsMenu => {
    if (needsMenu) load();
});

/** Runs a task that scrolls through the original menu, covered by the overlay. */
const withOriginalMenu = async (task: () => Promise<void>) => {
    const { scrollX, scrollY } = window;
    isLoading.value = true;

    try {
        await task();
    } finally {
        isLoading.value = false;
        await nextTick(); // the page needs its final height before scrolling back
        if (props.main.isConnected) window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    }
}

const load = () => withOriginalMenu(async () => {
    try {
        const loadedMenu = await loadMenu(props.main);
        if (isActive.value) menu.value = loadedMenu; // otherwise it was reset while loading
    } catch (error) {
        reset();
        throw error;
    }
});

const openProduct = async (event: Event) => {
    const product = categories.value
        .flatMap(category => category.products)
        .find(({ cell }) => cell.contains(event.target as Node));
    if (!product) return;

    const liveCard = getLiveCard(product);
    if (liveCard) return liveCard.click();

    await withOriginalMenu(async () => (await reloadCard(props.main, product))?.click());
}

const reset = () => {
    sortOrder.value = 'none';
    minPrice.value = '';
    maxPrice.value = '';
}

// The site's category tabs and search act on the original menu, so it has to be back before they run.
const listeners = new AbortController();
const options = { capture: true, signal: listeners.signal };

const resetSearch = () => {
    menu.value = null; // searching changes which products are listed
    reset();
}

document.addEventListener('click', ({ target }) => {
    if (isCategoryTab(target as Element)) reset();
    if (isSiteSearchIcon(target as Element)) resetSearch();
}, options);

document.addEventListener('input', ({ target }) => {
    if (isSiteSearch(target as Element)) resetSearch();
}, options);

onBeforeUnmount(() => listeners.abort());
</script>

<style lang="scss">
#py-menu-sort[data-active]~#main-content,
#py-menu-sort:not([data-active]) .py-sort-results {
    display: none !important;
}

// A sorted list has no category titles: hide whatever is not a card, inside a card or around one.
.py-sorted :not([role="article"], [role="article"] *, :has([role="article"])) {
    display: none;
}

.py-sort-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    margin: 12px 16px 0;
    border: 0;
    font-size: 14px;

    select,
    input {
        height: 32px;
        box-sizing: border-box;
        margin-left: 4px;
        padding: 0 8px;
        border: 1px solid rgb(219, 218, 222);
        border-radius: 6px;
        background: rgb(255, 255, 255);
        color: rgb(16, 4, 35);
        font: inherit;
    }

    input {
        width: 90px;
    }
}

.py-sort-message {
    margin: 12px 16px;
    font-size: 14px;
}

.py-sort-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgb(255, 255, 255);
    color: rgb(16, 4, 35);
    font-size: 18px;
}
</style>
