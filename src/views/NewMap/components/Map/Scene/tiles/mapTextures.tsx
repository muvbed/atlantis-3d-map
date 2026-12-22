import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    type ReactNode,
} from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import {
    createTexturePool,
    type Lease,
} from '@/views/NewMap/components/Map/Scene/tiles/texturePool';

const TEXTURE_BUDGET_BYTES = 1280 * 1024 * 1024;

export type TextureLease = Lease<THREE.CompressedTexture>;

export type MapTextures = {
    acquire(url: string): TextureLease;
    hasRoom(): boolean;
};

const textureBytes = ({ mipmaps }: THREE.CompressedTexture) =>
    mipmaps?.reduce((sum, { data }) => sum + data.byteLength, 0) ?? 0;

function createLoader(gl: THREE.WebGLRenderer) {
    const manager = new THREE.LoadingManager();
    const loader = new KTX2Loader(manager)
        .setTranscoderPath('/basis/')
        .detectSupport(gl);
    const pool = createTexturePool(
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

    return {
        ...pool,
        dispose() {
            manager.abort();
            pool.dispose();
            loader.dispose();
        },
    };
}

function createMapTextures(gl: THREE.WebGLRenderer) {
    let current: ReturnType<typeof createLoader> | null = null;

    return {
        acquire: (url: string) => (current ??= createLoader(gl)).acquire(url),
        hasRoom: () => current?.hasRoom() ?? true,
        dispose() {
            current?.dispose();
            current = null;
        },
    };
}

const MapTexturesContext = createContext<MapTextures | null>(null);

export function MapTexturesProvider({ children }: { children: ReactNode }) {
    const gl = useThree(state => state.gl);
    const textures = useMemo(() => createMapTextures(gl), [gl]);

    useEffect(() => () => textures.dispose(), [textures]);

    return <MapTexturesContext value={textures}>{children}</MapTexturesContext>;
}

export function useMapTextures(): MapTextures {
    const textures = useContext(MapTexturesContext);

    if (!textures)
        throw new Error(
            'useMapTextures must be used inside MapTexturesProvider',
        );

    return textures;
}
