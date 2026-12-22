import { useLanguage } from '@/hooks/useLanguage';

export function ControlsHint() {
    const { t } = useLanguage();

    return (
        <div className="absolute right-8 bottom-4 hidden rounded bg-white/90 p-3 font-sans text-xs text-gray-800 shadow-lg md:block">
            <div className="mb-1 font-bold">{t('3D Карта', '3D map')}</div>
            <div>{t('ЛКМ — перемещение', 'Left click — pan')}</div>
            <div>{t('ПКМ — вращение', 'Right click — rotate')}</div>
            <div>{t('Колёсико — зум', 'Scroll wheel — zoom')}</div>
            <div>
                {t('Клик по метке — информация', 'Click a marker — details')}
            </div>
        </div>
    );
}
