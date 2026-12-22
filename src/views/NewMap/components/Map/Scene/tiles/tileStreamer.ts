import type {
    MapTextures,
    TextureLease,
} from '@/views/NewMap/components/Map/Scene/tiles/mapTextures';
import type { TileUniforms } from '@/views/NewMap/components/Map/Scene/tiles/material';

type TileInit<T> = {
    uniforms: TileUniforms;
    urls: string[];
    data: T;
};

type Tile<T> = TileInit<T> & {
    leases: TextureLease[];
    ready: boolean;
    failures: number;
    retryAt: number;
};

const RETRY_DELAY_MS = 2000;
const MAX_FAILURES = 2;
const MAX_CONCURRENT_LOADS = 8;

export function createTileStreamer<T>({
    textures,
    loadDistance,
    unloadDistance,
    now = () => performance.now(),
}: {
    textures: MapTextures;
    loadDistance: number;
    unloadDistance: number;
    now?: () => number;
}) {
    const tiles: Tile<T>[] = [];
    let active = 0;

    function unload(tile: Tile<T>) {
        tile.uniforms.useDetail.value = 0;
        tile.uniforms.mapHigh.value = null;
        tile.uniforms.emissiveMapHigh.value = null;
        tile.ready = false;

        for (const lease of tile.leases) lease.release();

        tile.leases = [];
    }

    async function load(tile: Tile<T>) {
        const leases = tile.urls.map(textures.acquire);

        tile.leases = leases;
        active++;

        try {
            const [albedo, mask] = await Promise.all(
                leases.map(lease => lease.ready),
            );

            if (tile.leases !== leases) return;

            tile.uniforms.mapHigh.value = albedo;
            tile.uniforms.emissiveMapHigh.value = mask ?? null;
            tile.uniforms.useDetail.value = 1;
            tile.ready = true;
            tile.failures = 0;
        } catch (error) {
            if (tile.leases !== leases) return;

            console.warn('Failed to load high textures', tile.urls, error);
            unload(tile);
            tile.failures++;
            tile.retryAt = now() + RETRY_DELAY_MS;
        } finally {
            active--;
        }
    }

    return {
        tiles: tiles as readonly Tile<T>[],

        add(init: TileInit<T>) {
            tiles.push({
                ...init,
                leases: [],
                ready: false,
                failures: 0,
                retryAt: 0,
            });
        },

        update(measure: (data: T) => number | null, detailMode: boolean) {
            const queue: { tile: Tile<T>; distance: number }[] = [];

            for (const tile of tiles) {
                const distance = detailMode ? measure(tile.data) : null;
                const limit = tile.ready ? unloadDistance : loadDistance;

                if (distance === null || distance >= limit) {
                    if (tile.leases.length) unload(tile);

                    tile.failures = 0;
                } else if (
                    !tile.leases.length &&
                    tile.failures < MAX_FAILURES &&
                    now() >= tile.retryAt
                )
                    queue.push({ tile, distance });
            }

            queue.sort((a, b) => a.distance - b.distance);

            for (const { tile } of queue) {
                if (active >= MAX_CONCURRENT_LOADS || !textures.hasRoom())
                    break;

                void load(tile);
            }
        },

        dispose() {
            for (const tile of tiles) unload(tile);

            tiles.length = 0;
        },
    };
}

export type TileStreamer<T> = ReturnType<typeof createTileStreamer<T>>;
