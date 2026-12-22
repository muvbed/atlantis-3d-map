import { Suspense, useRef, useState, type FC } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import dynamic from 'next/dynamic';
import type { CardInfo, CardsInfo } from '@/app/lib/types/types';
import { useLanguage } from '@/hooks/useLanguage';
import Notice from '@/components/Notice';
import { MapFailure } from '@/views/NewMap/components/Map/MapFailure';
import { preloadModels } from '@/views/NewMap/components/Map/Scene/models';
import { MapTexturesProvider } from '@/views/NewMap/components/Map/Scene/tiles/mapTextures';
import type { BaseStatus } from '@/views/NewMap/components/Map/Scene/tiles/useTileMaterials';
import LoadingScreen from '@/views/NewMap/components/Map/Scene/LoadingScreen';
import MapPoints from '@/views/NewMap/components/Map/Scene/MapPoints';
import { pinsFirst } from '@/views/NewMap/components/Map/Scene/MapPoints/markers';
import MapLabels from '@/views/NewMap/components/Map/Scene/MapLabels';
import { createGround } from '@/views/NewMap/components/Map/Scene/ground';
import {
    CameraControls,
    type CameraControlsHandle,
} from '@/views/NewMap/components/Map/Scene/CameraControls';
import {
    CAMERA_DEFAULT,
    CAMERA_LENS,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';
import { FogController } from '@/views/NewMap/components/Map/Scene/FogController';
import { CheckboxPanel } from '@/views/NewMap/components/Map/Scene/CheckboxPanel';
import {
    BASE_FIELDS,
    type Field,
} from '@/views/NewMap/components/Map/Scene/fields';
import { ModelGroup } from '@/views/NewMap/components/Map/Scene/ModelGroup';
import { ControlsHint } from '@/views/NewMap/components/Map/Scene/ControlsHint';
import { MapTooltip } from '@/views/NewMap/components/Map/Scene/MapTooltip';
import { useCameraView } from '@/views/NewMap/components/Map/Scene/useCameraView';
import { useMapFocus } from '@/views/NewMap/components/Map/Scene/useMapFocus';
import { useWebGLSupport } from '@/views/NewMap/components/Map/Scene/useWebGLSupport';

const ModalWindow = dynamic(() => import('@/components/MapModal'));

preloadModels();

const CONTEXT_OPTIONS = {
    alpha: true,
    antialias: true,
    stencil: false,
    powerPreference: 'high-performance',
} as const;
const RENDERER_OPTIONS = {
    ...CONTEXT_OPTIONS,
    toneMapping: THREE.NeutralToneMapping,
    toneMappingExposure: 1.5,
};

interface SceneProps {
    mapCardsData: CardsInfo | null;
}

const Scene: FC<SceneProps> = ({ mapCardsData }) => {
    const { t } = useLanguage();
    const [ground] = useState(createGround);
    const { canvasRef, support } = useWebGLSupport(CONTEXT_OPTIONS);
    const cameraRef = useRef<CameraControlsHandle>(null);
    const view = useCameraView();
    const focus = useMapFocus(cameraRef);
    const [activeFields, setActiveFields] = useState<Field[]>([...BASE_FIELDS]);
    const [baseStatus, setBaseStatus] = useState<BaseStatus | 'loading'>(
        'loading',
    );
    const [modalCard, setModalCard] = useState<CardInfo | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (support.status === 'unavailable') return <MapFailure reason="webgl" />;

    if (support.status === 'textures-too-small')
        return <MapFailure reason="textures" limit={support.maxTextureSize} />;

    const openCard = (card: CardInfo) => {
        setModalCard(card);
        setIsModalOpen(true);
    };

    return (
        <div className="relative h-full w-full touch-none select-none">
            {baseStatus === 'loading' && <LoadingScreen />}
            {baseStatus === 'failed' && (
                <Notice
                    role="alert"
                    className="absolute top-4 left-1/2 -translate-x-1/2 text-center"
                    action={t('Перезагрузить страницу', 'Reload page')}
                    onAction={() => window.location.reload()}
                >
                    {t(
                        'Часть карты не загрузилась.',
                        'Part of the map failed to load.',
                    )}
                </Notice>
            )}
            <Canvas
                ref={canvasRef}
                className="cursor-grab active:cursor-grabbing"
                gl={RENDERER_OPTIONS}
                camera={{ ...CAMERA_LENS, position: CAMERA_DEFAULT.position }}
                onCreated={state => state.setEvents({ filter: pinsFirst })}
                style={{
                    background: 'linear-gradient(to bottom, #87ceeb, #E0F7FA)',
                }}
            >
                {support.status === 'ready' && (
                    <>
                        <CameraControls
                            ref={cameraRef}
                            ground={ground}
                            onChange={view.onChange}
                            onMovingChange={view.onMovingChange}
                        />
                        <FogController />
                        <MapTexturesProvider>
                            <Suspense fallback={null}>
                                <Environment files="images/map/hdri/sunrise.exr" />
                                <ModelGroup
                                    ground={ground}
                                    detail={view.detail}
                                    isCameraMoving={view.moving}
                                    activeFields={activeFields}
                                    onBaseSettled={setBaseStatus}
                                />
                                <MapPoints
                                    disabled={focus.flying}
                                    showPlaces={!view.detail}
                                    onSelect={focus.flyTo}
                                />
                                <MapLabels shown={!view.detail} />
                            </Suspense>
                        </MapTexturesProvider>
                    </>
                )}
            </Canvas>

            <CheckboxPanel
                activeFields={activeFields}
                onFieldsChange={setActiveFields}
            />

            <ControlsHint />

            {!view.atOverview && !focus.flying && (
                <button
                    onClick={focus.reset}
                    className="absolute top-4 right-4 cursor-pointer rounded bg-blue-500/90 px-4 py-2 font-sans text-sm text-white shadow-lg transition hover:bg-blue-600 md:top-auto md:right-8 md:bottom-42"
                >
                    {t('Вернуться к общему виду', 'Back to overview')}
                </button>
            )}

            {focus.slug && (
                <MapTooltip
                    card={mapCardsData?.get(focus.slug)}
                    onOpenCard={openCard}
                    onDismiss={focus.clear}
                />
            )}

            {modalCard && (
                <ModalWindow
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    info={modalCard}
                />
            )}
        </div>
    );
};

export default Scene;
