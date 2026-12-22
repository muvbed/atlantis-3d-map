import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { PropertyBinding } from 'three';
import { findTile } from '../src/views/NewMap/components/Map/Scene/tiles/config.ts';

const readNodes = file => {
    const glb = readFileSync(file);

    return JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).nodes;
};

test('every mesh has its textures on disk', () => {
    let meshes = 0;

    for (const file of readdirSync('public/models')) {
        for (const { name, mesh } of readNodes('public/models/' + file)) {
            if (mesh === undefined) continue;

            meshes++;
            const tile = findTile(PropertyBinding.sanitizeNodeName(name));

            assert.ok(tile, name);

            for (const url of [
                tile.group.lowPath,
                tile.group.maskLowPath,
                ...tile.highUrls,
            ])
                if (url) assert.ok(existsSync('public/' + url), url);
        }
    }

    assert.equal(meshes, 411);
});
