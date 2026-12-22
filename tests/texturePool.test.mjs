import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTexturePool } from '../src/views/NewMap/components/Map/Scene/tiles/texturePool.ts';

const flush = () => new Promise(resolve => setImmediate(resolve));

function setup(budget) {
    const starts = [];
    const drops = [];
    const pending = new Map();
    const pool = createTexturePool(
        key =>
            new Promise((resolve, reject) => {
                starts.push(key);
                pending.set(key, {
                    finish: () => resolve({ dispose: () => drops.push(key) }),
                    reject,
                });
            }),
        () => 10,
        budget,
    );
    const load = async key => {
        const lease = pool.acquire(key);

        pending.get(key).finish();
        await lease.ready;

        return lease;
    };

    return { pool, starts, drops, pending, load };
}

test('loads a key once and keeps it while somebody holds it', async () => {
    const { pool, starts, drops, load } = setup(5);
    const first = await load('A');
    const second = pool.acquire('A');

    assert.equal(first.ready, second.ready);
    assert.deepEqual(starts, ['A']);

    first.release();
    assert.deepEqual(drops, []);

    second.release();
    assert.deepEqual(drops, ['A']);
});

test('keeps released textures within the budget and evicts the oldest first', async () => {
    const { pool, starts, drops, load } = setup(20);

    (await load('A')).release();
    (await load('B')).release();
    pool.acquire('A').release();
    assert.deepEqual(starts, ['A', 'B']);

    await load('C');
    assert.deepEqual(drops, ['B']);
});

test('has room only while the held textures fit the budget', async () => {
    const { pool, load } = setup(20);
    const a = await load('A');

    assert.equal(pool.hasRoom(), true);
    await load('B');
    assert.equal(pool.hasRoom(), false);

    a.release();
    assert.equal(pool.hasRoom(), true);
});

test('a failed key can be requested again', async () => {
    const { pool, starts, pending, load } = setup(20);
    const lease = pool.acquire('A');

    pending.get('A').reject(new Error('offline'));
    await assert.rejects(lease.ready, /offline/);
    lease.release();

    await load('A');
    assert.deepEqual(starts, ['A', 'A']);
});

test('dispose drops everything, including textures that arrive later', async () => {
    const { pool, drops, pending, load } = setup(20);

    await load('A');
    pool.acquire('B');
    pool.dispose();
    assert.deepEqual(drops, ['A']);

    pending.get('B').finish();
    await flush();
    assert.deepEqual(drops, ['A', 'B']);
});
