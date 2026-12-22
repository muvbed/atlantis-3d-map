import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Frustum, Matrix4 } from 'three';
import type { TileStreamer } from '@/views/NewMap/components/Map/Scene/tiles/tileStreamer';
import type { TileView } from '@/views/NewMap/components/Map/Scene/tiles/useTileMaterials';

const ANALYSIS_INTERVAL = 0.1;

const frustum = new Frustum();
const viewProjection = new Matrix4();

export function useTileStreaming(
    streamerRef: RefObject<TileStreamer<TileView> | null>,
    detail: boolean,
    paused: boolean,
) {
    const lastAnalysisRef = useRef(0);

    useFrame(({ camera, clock }) => {
        const streamer = streamerRef.current;

        if (!streamer || streamer.tiles.length === 0) return;

        const now = clock.elapsedTime;

        if (!paused && now - lastAnalysisRef.current > ANALYSIS_INTERVAL) {
            lastAnalysisRef.current = now;

            camera.updateMatrixWorld();
            frustum.setFromProjectionMatrix(
                viewProjection.multiplyMatrices(
                    camera.projectionMatrix,
                    camera.matrixWorldInverse,
                ),
            );

            streamer.update(
                ({ mesh, center }) =>
                    frustum.intersectsObject(mesh)
                        ? center.distanceTo(camera.position)
                        : null,
                detail,
            );
        }
    });
}
