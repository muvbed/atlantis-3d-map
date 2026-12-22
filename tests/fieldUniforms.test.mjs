import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFieldUniforms } from '../src/views/NewMap/components/Map/Scene/tiles/fieldUniforms.ts';

const COLORS = {
    r: '#00fff9',
    g: '#facc25',
    b: '#7725fa',
    a: '#fa2549',
    rg: '#7de68f',
    rb: '#3c92fa',
    gb: '#b97990',
};
const MASKS = { r: 1, g: 2, b: 4, a: 8, rg: 3, rb: 5, gb: 6 };
const FLAGS = ['r', 'g', 'b', 'a'];

test('colors are set once and keep their hex values', () => {
    const { uniforms } = createFieldUniforms(COLORS);

    assert.equal(Object.keys(uniforms).length, 14);
    assert.equal(uniforms.groupIntensityRGB, undefined);

    for (const [key, hex] of Object.entries(COLORS))
        assert.equal(
            '#' +
                uniforms['groupColor' + key.toUpperCase()].value.getHexString(),
            hex,
        );
});

test('each selection lights its fields and their overlaps in one shared set', () => {
    const fields = createFieldUniforms(COLORS);
    const copies = Array.from({ length: 405 }, () => ({ ...fields.uniforms }));

    for (let bits = 0; bits < 16; bits++) {
        fields.update(FLAGS.filter((_, i) => bits & (1 << i)));

        for (const [key, mask] of Object.entries(MASKS)) {
            const name = 'groupIntensity' + key.toUpperCase();
            const value = (bits & mask) === mask ? 1 : 0;

            assert.ok(
                copies.every(
                    u =>
                        u[name] === fields.uniforms[name] &&
                        u[name].value === value,
                ),
            );
        }
    }
});
