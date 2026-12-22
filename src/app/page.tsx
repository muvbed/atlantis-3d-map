'use client';

import { useEffect } from 'react';
import MapView from '@/views/NewMap/components/Map';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Notice from '@/components/Notice';
import { useCardsInfo } from '@/hooks/useCardsInfo';
import { useLanguage } from '@/hooks/useLanguage';

const MapPage = () => {
    const { language, t } = useLanguage();
    const { cards, failed, retry } = useCardsInfo(language);

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    return (
        <>
            <MapView mapCardsData={cards} />
            <LanguageSwitcher />
            {failed && (
                <Notice
                    role="status"
                    className="fixed top-4 right-4 max-w-xs"
                    action={t('Повторить', 'Retry')}
                    onAction={retry}
                >
                    {t(
                        'Данные о предприятиях сейчас недоступны. Карта работает, но карточки не откроются.',
                        "Company data is unavailable right now. The map works, but company cards won't open.",
                    )}
                </Notice>
            )}
        </>
    );
};

export default MapPage;
