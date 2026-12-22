import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'ru' | 'en';

interface LanguageStore {
    language: Language;
    changeLanguage: (language: Language) => void;
}

const useLanguageStore = create<LanguageStore>()(
    persist(
        set => ({
            language: 'ru',
            changeLanguage: language => set({ language }),
        }),
        { name: 'app_language' },
    ),
);

export const useLanguage = () => {
    const { language, changeLanguage } = useLanguageStore();
    const t = (ru: string, en: string) => (language === 'en' ? en : ru);

    return { language, changeLanguage, t };
};
