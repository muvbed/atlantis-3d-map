import { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import {
    createTexturePool,
    type Lease,
} from '@/views/NewMap/components/Map/Scene/tiles/texturePool';

const TEXTURE_BUDGET_BYTES = 1280 * 1024 * 1024;

export type TextureLease = Lease<THREE.CompressedTexture>;

export type MapTextures = ReturnType<typeof createMapTextures>;

const textureBytes = ({ mipmaps }: THREE.CompressedTexture) =>
    mipmaps.reduce((sum, { data }) => sum + data.byteLength, 0);

function createMapTextures(gl: THREE.WebGLRenderer) {
    const loader = new KTX2Loader()
        .setTranscoderPath('basis/')
        .detectSupport(gl);

    return createTexturePool(
        async (url: string) => {
            const texture = await loader.loadAsync(url);

            texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

            if (url.includes('/albedo/'))
                texture.colorSpace = THREE.SRGBColorSpace;

            gl.initTexture(texture);

            return texture;
        },
        textureBytes,
        TEXTURE_BUDGET_BYTES,
    );
}

export function useMapTextures() {
    const gl = useThree(state => state.gl);

    return useMemo(() => createMapTextures(gl), [gl]);
}
