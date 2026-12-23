import { useLanguage } from '@/hooks/useLanguage';

export function ControlsHint() {
    const { t } = useLanguage();

    return (
        <div className="pointer-events-none absolute right-4 bottom-4 left-52 ml-auto w-fit rounded bg-white/90 p-3 font-sans text-xs text-gray-800 shadow-lg md:right-8">
            <div className="mb-1 font-bold">{t('3D Карта', '3D map')}</div>
            <div className="pointer-coarse:hidden">
                <div>{t('ЛКМ — перемещение', 'Left click — pan')}</div>
                <div>{t('ПКМ — вращение', 'Right click — rotate')}</div>
                <div>{t('Колёсико — зум', 'Scroll wheel — zoom')}</div>
                <div>
                    {t(
                        'Клик по метке — информация',
                        'Click a marker — details',
                    )}
                </div>
            </div>
            <div className="hidden gap-1 text-balance pointer-coarse:grid">
                <div>
                    {t(
                        'Один палец\u00a0— перемещение',
                        'One finger\u00a0— pan',
                    )}
                </div>
                <div>
                    {t(
                        'Два пальца\u00a0— вращение и зум',
                        'Two fingers\u00a0— rotate and zoom',
                    )}
                </div>
                <div>
                    {t(
                        'Касание метки\u00a0— информация',
                        'Tap a marker\u00a0— details',
                    )}
                </div>
            </div>
        </div>
    );
}
