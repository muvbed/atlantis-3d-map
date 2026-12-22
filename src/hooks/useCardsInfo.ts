import useSWRImmutable from 'swr/immutable';
import { getCardsInfo } from '@/app/lib/data';
import type { Language } from '@/hooks/useLanguage';

const TIMEOUT_MS = 30000;

const fetchCards = ([, language]: readonly [string, Language]) =>
    getCardsInfo(language, AbortSignal.timeout(TIMEOUT_MS));

export function useCardsInfo(language: Language) {
    const { data, error, isValidating, mutate } = useSWRImmutable(
        ['cards', language] as const,
        fetchCards,
        {
            shouldRetryOnError: false,
            onError: error =>
                console.warn('Error fetching map cards data:', error),
        },
    );

    return {
        cards: data ?? null,
        failed: Boolean(error) && !isValidating,
        retry: () => mutate(),
    };
}
