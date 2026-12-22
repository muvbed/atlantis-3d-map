import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import {
    MAP_TEXTURE_EDGE,
    FRENS_TEXTURE_EDGE,
    supportsMap,
    supportsTexture,
} from '../src/views/NewMap/components/Map/Scene/tiles/limits.ts';

test('map and detail limits at device thresholds', () => {
    for (const limit of [2048, 4096, 7255, 7256, 8192, 10239, 10240, 16384]) {
        assert.equal(supportsMap(limit), limit >= 7256);
        assert.equal(
            supportsTexture('/images/map/low/albedo/Frens_Build.ktx2', limit),
            limit >= 10240,
        );
        assert.equal(
            supportsTexture(
                '/images/map/low/albedo/Tile_Bsu_1_Albedo_Low.ktx2',
                limit,
            ),
            limit >= 7256,
        );
    }
});

test('limits match current KTX2 headers, including the overseas base', () => {
    const root = 'public/images/map';
    const edges = new Map();

    for (const file of readdirSync(root, { recursive: true })) {
        if (!file.endsWith('.ktx2')) continue;

        const header = Buffer.alloc(48);
        const fd = openSync(join(root, file), 'r');

        try {
            assert.equal(
                readSync(fd, header, 0, header.length, 0),
                header.length,
            );
        } finally {
            closeSync(fd);
        }

        assert.equal(header.readUInt32LE(40), 1, file);
        const edge = Math.max(header.readUInt32LE(20), header.readUInt32LE(24));

        edges.set(file.replaceAll('\\', '/'), edge);
    }

    const frens = 'low/albedo/Frens_Build.ktx2';

    assert.equal(edges.get(frens), FRENS_TEXTURE_EDGE);
    edges.delete(frens);
    assert.equal(Math.max(...edges.values()), MAP_TEXTURE_EDGE);
    assert.equal(
        edges.get('high/albedo/overseas/Tile_Overseas_1_1001.ktx2'),
        6144,
    );
    assert.equal(
        [...edges.values()].filter(edge => edge === MAP_TEXTURE_EDGE).length,
        27,
    );
});
