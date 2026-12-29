import type { Category, Product } from './siteMenu';

export type SortOrder = 'none' | 'asc' | 'desc';

export interface PriceRange {
    min: number | null;
    max: number | null;
}

/** The categories to display: a single merged one when sorting, the original ones otherwise. */
export function filterMenu(categories: Category[], order: SortOrder, range: PriceRange): Category[] {
    const matching = categories
        .map(category => ({ ...category, products: category.products.filter(product => isInRange(product, range)) }))
        .filter(category => category.products.length > 0);

    if (order === 'none' || matching.length === 0) return matching;

    return [{ ...matching[0], products: sortProducts(matching.flatMap(category => category.products), order) }];
}

function isInRange({ price }: Product, { min, max }: PriceRange): boolean {
    if (min === null && max === null) return true;
    return price !== null && price >= (min ?? 0) && price <= (max ?? Infinity);
}

/** Products listed in several categories appear once; those without a price go last. */
function sortProducts(products: Product[], order: SortOrder): Product[] {
    const unique = Array.from(new Map(products.map(product => [product.key, product])).values());
    const direction = order === 'asc' ? 1 : -1;

    return unique.sort((a, b) => {
        if (a.price === null || b.price === null) return Number(a.price === null) - Number(b.price === null);
        return (a.price - b.price) * direction;
    });
}
