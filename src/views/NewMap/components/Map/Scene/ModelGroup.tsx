import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { Ground } from '@/views/NewMap/components/Map/Scene/ground';
import type { Field } from '@/views/NewMap/components/Map/Scene/fields';
import { ModelViewer } from '@/views/NewMap/components/Map/Scene/ModelViewer';
import type { BaseStatus } from '@/views/NewMap/components/Map/Scene/tiles/useTileMaterials';
import { useMapTextures } from '@/views/NewMap/components/Map/Scene/tiles/mapTextures';
import {
    BUILDING_MODEL_PATHS,
    MAP_MODEL_PATH,
} from '@/views/NewMap/components/Map/Scene/models';

export function ModelGroup({
    ground,
    detail,
    isCameraMoving,
    activeFields,
    onBaseSettled,
}: {
    ground: Ground;
    detail: boolean;
    isCameraMoving: boolean;
    activeFields: readonly Field[];
    onBaseSettled: (status: BaseStatus) => void;
}) {
    const textures = useMapTextures();

    return (
        <>
            {BUILDING_MODEL_PATHS.map(modelPath => (
                <ErrorBoundary key={modelPath} fallback={null}>
                    <Suspense fallback={null}>
                        <ModelViewer
                            ground={ground}
                            textures={textures}
                            modelPath={modelPath}
                            activeFields={activeFields}
                        />
                    </Suspense>
                </ErrorBoundary>
            ))}
            <ModelViewer
                ground={ground}
                textures={textures}
                modelPath={MAP_MODEL_PATH}
                detail={detail}
                isCameraMoving={isCameraMoving}
                onBaseSettled={onBaseSettled}
                activeFields={activeFields}
            />
        </>
    );
}
