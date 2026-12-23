import { useLayoutEffect, useMemo } from 'react';
import { Bvh, useGLTF } from '@react-three/drei';
import { CENTER } from 'three-mesh-bvh';
import type { Ground } from '@/views/NewMap/components/Map/Scene/ground';
import type { Field } from '@/views/NewMap/components/Map/Scene/fields';
import type { MapTextures } from '@/views/NewMap/components/Map/Scene/tiles/mapTextures';
import {
    useTileMaterials,
    type BaseStatus,
} from '@/views/NewMap/components/Map/Scene/tiles/useTileMaterials';
import { useTileStreaming } from '@/views/NewMap/components/Map/Scene/tiles/useTileStreaming';

interface ModelViewerProps {
    ground: Ground;
    textures: MapTextures;
    modelPath: string;
    detail?: boolean;
    isCameraMoving?: boolean;
    activeFields: readonly Field[];
    onBaseSettled?: (status: BaseStatus) => void;
}

export function ModelViewer({
    ground,
    textures,
    modelPath,
    detail = false,
    isCameraMoving = false,
    activeFields,
    onBaseSettled,
}: ModelViewerProps) {
    const { scene } = useGLTF(modelPath);
    const model = useMemo(() => scene.clone(true), [scene]);

    useLayoutEffect(() => ground.register(model), [ground, model]);

    const streamerRef = useTileMaterials(
        model,
        textures,
        activeFields,
        onBaseSettled,
    );

    useTileStreaming(streamerRef, detail, isCameraMoving);

    return (
        <Bvh strategy={CENTER}>
            <primitive object={model} />
        </Bvh>
    );
}
