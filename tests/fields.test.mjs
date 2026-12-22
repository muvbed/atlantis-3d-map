import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    allFieldsActive,
    changeFields,
} from '../src/views/NewMap/components/Map/Scene/fields.ts';

const flags = ['r', 'g', 'b', 'a'];

const expected = bits => flags.filter((_, i) => bits & (1 << i));

test('all 16 selections and each individual or collective transition', () => {
    for (let bits = 0; bits < 16; bits++) {
        const groups = Object.freeze(expected(bits));

        assert.equal(allFieldsActive(groups), bits === 15);

        for (const checked of [false, true]) {
            assert.deepEqual(
                changeFields(groups, 'all', checked),
                expected(checked ? 15 : 0),
            );

            for (const [i, key] of flags.entries()) {
                const next = checked ? bits | (1 << i) : bits & ~(1 << i);

                assert.deepEqual(
                    changeFields(groups, key, checked),
                    expected(next),
                );
            }
        }
    }
});

test('restore all fields after switching each one off and on', () => {
    assert.equal(allFieldsActive(flags), true);

    for (const key of flags) {
        const partial = changeFields(flags, key, false);

        assert.equal(allFieldsActive(partial), false);
        const all = changeFields(partial, key, true);

        assert.equal(allFieldsActive(all), true);
        assert.deepEqual(all, flags);
    }
});
