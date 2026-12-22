import clsx from 'clsx';

import { useLanguage, type Language } from '@/hooks/useLanguage';

const LANGUAGES: Language[] = ['ru', 'en'];

const LanguageSwitcher = () => {
    const { language, changeLanguage, t } = useLanguage();

    return (
        <div
            role="group"
            aria-label={t('Язык', 'Language')}
            className="fixed top-4 left-4 z-50 flex overflow-hidden rounded-lg font-sans text-sm text-white md:top-10 md:left-10"
            style={{ background: '#0717224D', backdropFilter: 'blur(15px)' }}
        >
            {LANGUAGES.map(code => (
                <button
                    key={code}
                    type="button"
                    aria-pressed={language === code}
                    onClick={() => changeLanguage(code)}
                    className={clsx(
                        'cursor-pointer px-3 py-2 uppercase transition-colors',
                        language === code ? 'bg-white/25' : 'hover:bg-white/10',
                    )}
                >
                    {code}
                </button>
            ))}
        </div>
    );
};

export default LanguageSwitcher;
