import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { createTileStreamer } from '../src/views/NewMap/components/Map/Scene/tiles/tileStreamer.ts';

mock.method(console, 'warn', () => {});

const flush = () => new Promise(resolve => setImmediate(resolve));

function setup() {
    const leases = [];
    let clock = 0;
    let room = true;
    const streamer = createTileStreamer({
        textures: {
            acquire(url) {
                const lease = { url, released: 0 };

                lease.ready = new Promise((resolve, reject) => {
                    lease.resolve = () => resolve('texture ' + url);
                    lease.reject = reject;
                });
                lease.release = () => lease.released++;
                leases.push(lease);

                return lease;
            },
            hasRoom: () => room,
        },
        loadDistance: 200,
        unloadDistance: 300,
        now: () => clock,
    });
    const add = (distance, urls = ['color', 'mask']) => {
        const tile = {
            view: { distance },
            uniforms: {
                useDetail: { value: 0 },
                mapHigh: { value: null },
                emissiveMapHigh: { value: null },
            },
        };

        streamer.add({ uniforms: tile.uniforms, urls, data: tile.view });

        return tile;
    };

    return {
        streamer,
        leases,
        add,
        update: (detail = true) =>
            streamer.update(view => view.distance, detail),
        finish: async () => {
            for (const lease of leases) lease.resolve();

            await flush();
        },
        advance: ms => (clock += ms),
        setRoom: value => (room = value),
    };
}

const urls = leases => leases.map(lease => lease.url);

test('switches a near visible tile to its high textures at once', async () => {
    const { add, update, finish, leases } = setup();
    const { uniforms } = add(100);

    update();
    assert.deepEqual(urls(leases), ['color', 'mask']);
    assert.equal(uniforms.useDetail.value, 0);

    await finish();
    assert.equal(uniforms.useDetail.value, 1);
    assert.equal(uniforms.mapHigh.value, 'texture color');
    assert.equal(uniforms.emissiveMapHigh.value, 'texture mask');

    update();
    assert.equal(leases.length, 2);
});

test('a tile without a mask needs only its color', async () => {
    const { add, update, finish } = setup();
    const { uniforms } = add(100, ['color']);

    update();
    await finish();
    assert.equal(uniforms.useDetail.value, 1);
    assert.equal(uniforms.emissiveMapHigh.value, null);
});

test('ignores far and hidden tiles and the overview mode', () => {
    const { add, update, leases } = setup();

    add(250);
    add(null);
    update();
    add(50);
    update(false);
    assert.equal(leases.length, 0);
});

test('starts the closest tiles first, eight at a time', async () => {
    const { add, update, finish, leases } = setup();

    for (let i = 0; i < 10; i++) add(190 - i * 10, ['tile-' + i]);

    update();
    assert.equal(leases.length, 8);
    assert.equal(leases[0].url, 'tile-9');

    await finish();
    update();
    assert.deepEqual(urls(leases.slice(8)), ['tile-1', 'tile-0']);
});

test('waits until the pool has room', () => {
    const { add, update, setRoom, leases } = setup();

    add(100);
    setRoom(false);
    update();
    assert.equal(leases.length, 0);

    setRoom(true);
    update();
    assert.equal(leases.length, 2);
});

test('keeps high textures up to the unload distance, then returns to low', async () => {
    const { add, update, finish, leases } = setup();
    const { uniforms, view } = add(100);

    update();
    await finish();
    view.distance = 299;
    update();
    assert.equal(uniforms.useDetail.value, 1);

    view.distance = 300;
    update();
    assert.equal(uniforms.useDetail.value, 0);
    assert.equal(uniforms.mapHigh.value, null);
    assert.ok(leases.every(lease => lease.released === 1));
});

test('ignores textures that arrive after the tile was left', async () => {
    const { add, update, finish, leases } = setup();
    const { uniforms, view } = add(100);

    update();
    view.distance = null;
    update();
    await finish();
    assert.equal(uniforms.useDetail.value, 0);
    assert.ok(leases.every(lease => lease.released === 1));
});

test('retries after a delay and gives up after two failures', async () => {
    const { add, update, advance, leases } = setup();
    const { view } = add(100, ['color']);
    const fail = async () => {
        leases.at(-1).reject(new Error('offline'));
        await flush();
    };

    update();
    await fail();
    update();
    assert.equal(leases.length, 1);

    advance(2000);
    update();
    assert.equal(leases.length, 2);

    await fail();
    advance(2000);
    update();
    assert.equal(leases.length, 2);

    view.distance = null;
    update();
    view.distance = 100;
    update();
    assert.equal(leases.length, 3);
});

test('dispose releases every texture', async () => {
    const { streamer, add, update, finish, leases } = setup();

    add(100);
    update();
    await finish();

    const loaded = leases.length;

    streamer.dispose();
    update();
    assert.ok(leases.every(lease => lease.released === 1));
    assert.equal(leases.length, loaded);
});
