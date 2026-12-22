import type { CardInfo, CardsInfo } from '@/app/lib/types/types';

const api = process.env.NEXT_PUBLIC_API_LINK;

const isObject = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === 'object' && !Array.isArray(value);

const text = (value: unknown) => (typeof value === 'string' ? value : '');

const statText = (value: unknown) =>
    typeof value === 'number' ? String(value) : text(value);

const items = (value: unknown) =>
    Array.isArray(value) ? value.filter(isObject) : [];

const httpUrl = (value: unknown, base?: string) => {
    const path = text(value);

    if (!path) return '';

    try {
        const url = new URL(path, base);

        return url.protocol === 'https:' || url.protocol === 'http:'
            ? url.href
            : '';
    } catch {
        return '';
    }
};

const toCard = (value: Record<string, unknown>, base: string): CardInfo => ({
    address: text(value.address),
    description: text(value.description),
    extra_link: httpUrl(value.extra_link),
    short_description: text(value.short_description),
    title_to_display: text(value.title_to_display),
    stats: items(value.stats)
        .map(stat => ({
            main_text: statText(stat.main_text),
            sub_text: statText(stat.sub_text),
        }))
        .filter(stat => stat.main_text || stat.sub_text),
    media: items(value.media)
        .map(item => {
            const image = isObject(item.image) ? item.image : {};

            return {
                image: httpUrl(image.original, base),
                alt: text(image.alt),
                video: httpUrl(item.video, base),
            };
        })
        .filter(item => item.image || item.video),
});

export const getCardsInfo = async (
    lang: 'ru' | 'en',
    signal: AbortSignal,
): Promise<CardsInfo> => {
    if (!api) throw new Error('NEXT_PUBLIC_API_LINK is missing');

    const base = api.endsWith('/') ? api : api + '/';
    const url = new URL('map/enterprises/', base);

    url.searchParams.set('lang', lang);
    const response = await fetch(url, { signal });

    if (!response.ok) throw new Error(`Cards API HTTP ${response.status}`);

    const data: unknown = await response.json();

    if (!isObject(data) || !isObject(data.map))
        throw new Error('Invalid cards map');

    const cards = new Map<string, CardInfo>();

    for (const [slug, value] of Object.entries(data.map)) {
        if (isObject(value)) cards.set(slug, toCard(value, base));
    }

    return cards;
};
