import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FILES = ['basis_transcoder.js', 'basis_transcoder.wasm'];

for (const name of FILES) {
    test(`public/basis/${name} matches the installed three`, () => {
        const copy = readFileSync(
            new URL(`../public/basis/${name}`, import.meta.url),
        );
        const original = readFileSync(
            new URL(
                `../node_modules/three/examples/jsm/libs/basis/${name}`,
                import.meta.url,
            ),
        );

        assert.ok(
            copy.equals(original),
            `Скопируйте заново node_modules/three/examples/jsm/libs/basis/${name} в public/basis/`,
        );
    });
}
