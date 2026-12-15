import type { Product } from './cms/types';

function extractUrl(img: unknown): string {
    if (!img) return "";
    if (typeof img === "string") return img;
    if (typeof img === "object" && "url" in (img as object)) return (img as { url: string }).url ?? "";
    return "";
}

export function getProductImageUrl(product: Product, fallback = ""): string {
    const url = extractUrl(product.images?.[0]);
    return url || fallback;
}

export function getProductImages(product: Product, fallback: string): string[] {
    const imgs = (product.images ?? []).map(extractUrl).filter(Boolean);
    return imgs.length ? imgs : [fallback];
}

// Splits raw markdown at the first heading that starts with "caracter", "feature" or "spec"
// (case-insensitive, h1-h4 or **bold** headings)
const SPLIT_RE = /^(#{1,4}[ \t]+|\*{1,2}|)(caracter[ií]|feature|spec)/im;

export function splitDescription(raw: string): { intro: string; specs: string | null } {
    const match = SPLIT_RE.exec(raw);
    if (!match) return { intro: raw, specs: null };
    return {
        intro: raw.slice(0, match.index).trim(),
        specs: raw.slice(match.index).trim(),
    };
}

export const BRAND_CATEGORY_ID: Record<string, string> = {
    bernardin: '6af357d83e671a576debb0b2',
    unia: '6af357e63e671a576debb0b3',
    'antonio-carraro': '6af358033e671a576debb0b5',
    samasz: '6af357f63e671a576debb0b4',
    // casale has no CMS category — brand page shows empty state
};

const BRAND_CATEGORY_NAMES = new Set(['Bernardin', 'Unia', 'Antonio Carraro', 'SaMASZ']);

const BRAND_NAME_BY_ID: Record<string, string> = {
    bernardin: 'Bernardin',
    unia: 'Unia',
    'antonio-carraro': 'Antonio Carraro',
    samasz: 'SaMASZ',
};

export function getCategoryNames(p: Product): string[] {
    if (!p.categories?.length) return [];
    const first = p.categories[0];
    if (typeof first === 'string') return p.categories as string[];
    return (p.categories as { _id: string; name: string }[]).map((c) => c.name);
}

export function getTypeNamesForProduct(p: Product): string[] {
    return getCategoryNames(p).filter((n) => !BRAND_CATEGORY_NAMES.has(n));
}

export function getBrandIdForProduct(p: Product): string | undefined {
    if (!p.categories?.length) return undefined;
    const first = p.categories[0];
    if (typeof first === 'string') {
        // categories are raw IDs — match against known brand category IDs
        for (const [brandId, catId] of Object.entries(BRAND_CATEGORY_ID)) {
            if ((p.categories as string[]).includes(catId)) return brandId;
        }
        return undefined;
    }
    // categories are populated objects — match by name
    const names = (p.categories as { _id: string; name: string }[]).map((c) => c.name);
    for (const [brandId, brandName] of Object.entries(BRAND_NAME_BY_ID)) {
        if (names.includes(brandName)) return brandId;
    }
    return undefined;
}

export function getMostSpecificTypes(p: Product, allCategories: { _id: string; name: string; parent: string | null }[]): string[] {
    const names = getTypeNamesForProduct(p);
    if (names.length <= 1) return names;
    const cats = names.map((n) => allCategories.find((c) => c.name === n)).filter(Boolean) as { _id: string; name: string; parent: string | null }[];
    // IDs of categories that are a parent of another cat in this product's list
    const parentIdsInList = new Set(cats.map((c) => c.parent).filter((id): id is string => id !== null && cats.some((c) => c._id === id)));
    return cats.filter((c) => !parentIdsInList.has(c._id)).map((c) => c.name);
}

export function slugifyType(name: string): string {
    return name
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
}
