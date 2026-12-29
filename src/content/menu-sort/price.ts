/**
 * Parses a localized price such as "$22.900", "$9999", "Bs. 45,50" or "RD$ 1,250.00".
 * The last separator is a decimal one only when followed by 1 or 2 digits; otherwise it groups thousands.
 */
export function parsePrice(text: string): number | null {
    const match = text.match(/\d[\d.,]*/);
    if (!match) return null;

    const raw = match[0].replace(/[.,]+$/, '');
    const decimals = raw.match(/[.,](\d{1,2})$/);
    const integerPart = decimals ? raw.slice(0, -decimals[0].length) : raw;

    return Number(`${integerPart.replace(/[.,]/g, '')}.${decimals ? decimals[1] : '0'}`);
}
