import useSWRImmutable from 'swr/immutable';
import { getCardsInfo } from '@/app/lib/data';
import type { Language } from '@/hooks/useLanguage';

const TIMEOUT_MS = 30000;

export function useCardsInfo(language: Language) {
    const { data, error, isValidating, mutate } = useSWRImmutable(
        language,
        () => getCardsInfo(language, AbortSignal.timeout(TIMEOUT_MS)),
        {
            shouldRetryOnError: false,
            onError: error =>
                console.warn('Error fetching map cards data:', error),
        },
    );

    return {
        cards: data,
        failed: Boolean(error) && !isValidating,
        retry: () => mutate(),
    };
}
