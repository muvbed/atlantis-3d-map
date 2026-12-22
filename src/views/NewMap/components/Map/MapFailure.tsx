import { useLanguage } from '@/hooks/useLanguage';
import { MAP_TEXTURE_EDGE } from '@/views/NewMap/components/Map/Scene/tiles/limits';

type MapFailureProps =
    | { reason?: 'webgl' }
    | { reason: 'textures'; limit: number };

export function MapFailure(props: MapFailureProps) {
    const { t } = useLanguage();

    const message =
        props.reason === 'textures'
            ? t(
                  `На этом устройстве 3D-карта недоступна. Браузер поддерживает текстуры до ${props.limit} пикселей по стороне. Для карты нужно не менее ${MAP_TEXTURE_EDGE}.`,
                  `The 3D map is not available on this device. Your browser supports textures up to ${props.limit} pixels per side; the map needs at least ${MAP_TEXTURE_EDGE}.`,
              )
            : props.reason === 'webgl'
              ? t(
                    'Браузер не смог запустить WebGL 2. Проверьте аппаратное ускорение или откройте карту в другом браузере.',
                    'Your browser could not start WebGL 2. Check that hardware acceleration is enabled or open the map in another browser.',
                )
              : t(
                    'Проверьте подключение к интернету и попробуйте загрузить карту ещё раз.',
                    'Check your internet connection and try loading the map again.',
                );

    return (
        <div
            role="alert"
            className="flex h-screen items-center justify-center bg-slate-950 p-6 text-center text-white"
        >
            <div className="max-w-md">
                <h2 className="mb-4 text-2xl font-bold">
                    {t(
                        'Не удалось открыть 3D-карту',
                        'Could not open the 3D map',
                    )}
                </h2>
                <p>{message}</p>
                {props.reason !== 'textures' && (
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-6 cursor-pointer rounded bg-white px-4 py-2 text-slate-950"
                    >
                        {t('Перезагрузить страницу', 'Reload page')}
                    </button>
                )}
            </div>
        </div>
    );
}
