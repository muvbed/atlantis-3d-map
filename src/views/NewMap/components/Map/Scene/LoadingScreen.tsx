import { useLanguage } from '@/hooks/useLanguage';

export default function LoadingScreen() {
    const { t } = useLanguage();

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black">
            <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                <p className="mt-4 text-lg text-white">
                    {t('Загрузка 3D-моделей…', 'Loading 3D models…')}
                </p>
            </div>
        </div>
    );
}
