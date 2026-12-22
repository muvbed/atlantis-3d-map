import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { isMesh } from '@/views/NewMap/components/Map/Scene/ground';
import {
    HIGH_TEXTURE_LOAD_DISTANCE,
    HIGH_TEXTURE_UNLOAD_DISTANCE,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';
import {
    FIELD_COLORS,
    type Field,
} from '@/views/NewMap/components/Map/Scene/fields';
import { createTileMaterial } from '@/views/NewMap/components/Map/Scene/tiles/material';
import { createFieldUniforms } from '@/views/NewMap/components/Map/Scene/tiles/fieldUniforms';
import { supportsTexture } from '@/views/NewMap/components/Map/Scene/tiles/limits';
import {
    useMapTextures,
    type TextureLease,
} from '@/views/NewMap/components/Map/Scene/tiles/mapTextures';
import { findTile } from '@/views/NewMap/components/Map/Scene/tiles/config';
import {
    createTileStreamer,
    type TileStreamer,
} from '@/views/NewMap/components/Map/Scene/tiles/tileStreamer';

export type TileView = {
    mesh: THREE.Mesh;
    center: THREE.Vector3;
};

export type BaseStatus = 'ready' | 'failed';

export function useTileMaterials(
    model: THREE.Object3D,
    activeFields: readonly Field[],
    onSettled?: (status: BaseStatus) => void,
) {
    const gl = useThree(state => state.gl);
    const textures = useMapTextures();
    const timeRef = useRef({ value: 0 });
    const [fields] = useState(() => createFieldUniforms(FIELD_COLORS));
    const streamerRef = useRef<TileStreamer<TileView> | null>(null);
    const settledRef = useRef<{ frame: number; failed: boolean } | null>(null);

    useLayoutEffect(() => {
        fields.update(activeFields);
    }, [fields, activeFields]);

    useEffect(() => {
        let live = true;
        let failed = false;
        const placeholder = new THREE.MeshStandardMaterial({ color: 0x38493f });
        const untextured = new THREE.MeshStandardMaterial({ color: 0xb9b8b2 });
        const broken = new THREE.MeshBasicMaterial({ color: 'red' });
        const materials: THREE.Material[] = [placeholder, untextured, broken];
        const leases: TextureLease[] = [];
        const streamer = createTileStreamer<TileView>({
            textures,
            loadDistance: HIGH_TEXTURE_LOAD_DISTANCE,
            unloadDistance: HIGH_TEXTURE_UNLOAD_DISTANCE,
        });

        const acquire = (url: string) => {
            const lease = textures.acquire(url);

            leases.push(lease);

            return lease.ready;
        };

        const loadTile = async (mesh: THREE.Mesh) => {
            const tile = findTile(mesh.name);

            if (
                !tile ||
                !supportsTexture(
                    tile.group.lowPath,
                    gl.capabilities.maxTextureSize,
                )
            ) {
                mesh.material = untextured;

                return;
            }

            mesh.material = placeholder;

            const { group, highUrls } = tile;

            try {
                const [map, mask] = await Promise.all([
                    acquire(group.lowPath),
                    group.maskLowPath
                        ? acquire(group.maskLowPath).catch(error => {
                              if (live)
                                  console.warn('Failed to load mask', error);

                              return null;
                          })
                        : null,
                ]);

                if (!live) return;

                const { material, uniforms } = createTileMaterial({
                    map,
                    mask,
                    overseas: group.overseas,
                    time: timeRef.current,
                    fieldUniforms: fields.uniforms,
                });

                materials.push(material);
                mesh.material = material;

                if (highUrls.length)
                    streamer.add({
                        uniforms,
                        urls: highUrls,
                        data: {
                            mesh,
                            center: new THREE.Box3()
                                .setFromObject(mesh)
                                .getCenter(new THREE.Vector3()),
                        },
                    });
            } catch (error) {
                if (!live) return;

                failed = true;
                console.warn(`Failed to load tile "${mesh.name}"`, error);
                mesh.material = broken;
            }
        };

        const jobs: Promise<void>[] = [];

        model.traverse(object => {
            if (isMesh(object)) jobs.push(loadTile(object));
        });

        streamerRef.current = streamer;

        void Promise.all(jobs).then(() => {
            if (live)
                settledRef.current = { frame: gl.info.render.frame, failed };
        });

        return () => {
            live = false;
            settledRef.current = null;
            streamerRef.current = null;
            streamer.dispose();

            for (const material of materials) material.dispose();

            for (const lease of leases) lease.release();
        };
    }, [model, textures, gl, fields]);

    useFrame(({ clock }) => {
        timeRef.current.value = clock.elapsedTime;

        const settled = settledRef.current;

        if (!settled || gl.info.render.frame <= settled.frame) return;

        settledRef.current = null;
        onSettled?.(settled.failed ? 'failed' : 'ready');
    });

    return streamerRef;
}
