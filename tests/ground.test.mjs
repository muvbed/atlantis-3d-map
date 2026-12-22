import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BoxGeometry, Group, Mesh, Raycaster, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createGround } from '../src/views/NewMap/components/Map/Scene/ground.ts';

function close(actual, expected) {
    assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} vs ${expected}`);
}

async function load(file) {
    const buffer = readFileSync('public/models/' + file + '.glb');
    const data = buffer.buffer.slice(
        buffer.byteOffset,
        buffer.byteOffset + buffer.byteLength,
    );
    const { scene } = await new GLTFLoader().parseAsync(data, '');

    return scene.clone(true);
}

test('107 positions vs full raycast with map, all buildings and after cleanup', async () => {
    const ground = createGround();
    const meshes = [];
    const points = [
        [-1682.5, 388.7],
        [-1238.2, 114.7],
        [-1312.5, 413.2],
        [-1311.9, 411],
        [69.3, 256.7],
        [722, 475.7],
        [50000, 50000],
    ];

    for (let i = 0; i < 100; i++) {
        points.push([-2375 + ((i * 617) % 3400), -800 + ((i * 431) % 1700)]);
    }

    const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));

    function verify() {
        for (const [x, z] of points) {
            ray.ray.origin.set(x, 2000, z);
            const expected = Math.max(
                0,
                ray.intersectObjects(meshes, false)[0]?.point.y ?? 0,
            );

            close(ground.getHeight(x, z), expected);
            close(ground.clampHeight(new Vector3(x, -1, z)), expected + 2);
        }
    }

    async function add(name) {
        const root = await load(name);

        root.traverse(node => {
            if (node.isMesh) meshes.push(node);
        });

        return ground.register(root);
    }

    const clearMap = await add('map');

    assert.equal(meshes.length, 405);
    verify();
    const off = [];

    for (const file of [
        'compl',
        'FoodLim_Build',
        'bsu1',
        'bsu2',
        'AMilk_Build',
    ]) {
        off.push(await add(file));
    }

    const roof = [69.3, 256.7];
    const before = ground.getHeight(...roof);
    const removeFrens = await add('Frens_Build');

    assert.ok(ground.getHeight(...roof) > before + 0.4);
    assert.equal(meshes.length, 411);
    verify();
    ground.getHeight(...roof);
    removeFrens();
    close(ground.getHeight(...roof), before);
    off.forEach(remove => remove());
    meshes.length = 405;
    verify();
    clearMap();
    close(ground.getHeight(...roof), 0);
});

test('transformed root, stale cleanup, high camera and exact cache', () => {
    const ground = createGround();
    const group = new Group();
    const mesh = new Mesh(new BoxGeometry(2, 4, 2));

    group.add(mesh);
    group.position.set(3, 5, 3);
    const raycast = mesh.raycast.bind(mesh);
    let calls = 0;

    mesh.raycast = (...args) => {
        calls++;

        return raycast(...args);
    };
    const first = ground.register(group);

    close(ground.clampHeight(new Vector3(3, 900, 3)), 900);
    assert.equal(calls, 0);
    close(ground.getHeight(3, 3), 7);
    close(ground.getHeight(3, 3), 7);
    assert.equal(calls, 1);
    close(ground.getHeight(5, 3), 0);
    group.position.y = 12;
    group.scale.y = 2;
    const second = ground.register(group);

    first();
    close(ground.clampHeight(new Vector3(3, 1, 3)), 18);
    second();
    second();
    close(ground.clampHeight(new Vector3(3, 1, 3)), 2);
    mesh.geometry.dispose();
    mesh.material.dispose();
});

test('box filter preserves boundaries, transforms and shared geometry', () => {
    const ground = createGround();
    const geometry = new BoxGeometry(32, 1, 32, 48, 1, 48);
    const mesh = new Mesh(geometry);
    const original = geometry.index;
    const second = mesh.clone();

    second.position.set(6, 8, 3);
    second.rotation.set(0.1, 0.3, 0.25);
    second.scale.set(1.5, 1, 2);
    const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
    const off = ground.register(mesh);
    const remove = ground.register(second);

    for (const x of [-16, -15.999, -12, 0, 3, 5, 14, 16, 20]) {
        for (const z of [-16, -12, 0, 6, 15, 16, 22]) {
            ray.ray.origin.set(x, 2000, z);
            const hits = ray.intersectObjects([mesh, second], false);

            close(ground.getHeight(x, z), Math.max(0, hits[0]?.point.y ?? 0));
        }
    }

    remove();
    close(ground.getHeight(16, 16), 0.5);
    close(ground.getHeight(0, 0), 0.5);
    assert.equal(geometry.index, original);
    off();
    geometry.dispose();
    mesh.material.dispose();
});
