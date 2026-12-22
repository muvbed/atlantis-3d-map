import { Box3, Raycaster, Vector3 } from 'three';
import type { Intersection, Mesh, Object3D } from 'three';

type Surface = {
    mesh: Mesh;
    box: Box3;
};

export const isMesh = (object: Object3D): object is Mesh => 'isMesh' in object;

export function createGround() {
    const groups = new Map<Object3D, Surface[]>();
    const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
    const hits: Intersection[] = [];
    let highest = 0;
    let lastX = NaN;
    let lastZ = NaN;
    let lastHeight = 0;

    function invalidate() {
        lastX = NaN;
        highest = 0;

        for (const surfaces of groups.values()) {
            for (const { box } of surfaces) {
                highest = Math.max(highest, box.max.y);
            }
        }
    }

    function register(root: Object3D) {
        const surfaces: Surface[] = [];

        root.updateWorldMatrix(true, true);
        root.traverse(mesh => {
            if (!isMesh(mesh)) return;

            const geometry = mesh.geometry;

            if (!geometry.boundingBox) geometry.computeBoundingBox();

            const box = new Box3()
                .copy(geometry.boundingBox!)
                .applyMatrix4(mesh.matrixWorld);

            surfaces.push({ mesh, box });
        });
        groups.set(root, surfaces);
        invalidate();

        return () => {
            if (groups.get(root) !== surfaces) return;

            groups.delete(root);
            invalidate();
        };
    }

    function getHeight(x: number, z: number) {
        if (x === lastX && z === lastZ) return lastHeight;

        let height = 0;

        ray.ray.origin.set(x, 2000, z);

        for (const surfaces of groups.values()) {
            for (const { mesh, box } of surfaces) {
                if (
                    box.max.y <= height ||
                    x < box.min.x ||
                    x > box.max.x ||
                    z < box.min.z ||
                    z > box.max.z
                )
                    continue;

                hits.length = 0;
                ray.intersectObject(mesh, false, hits);

                if (hits.length) height = Math.max(height, hits[0].point.y);
            }
        }

        hits.length = 0;
        lastX = x;
        lastZ = z;
        lastHeight = height;

        return height;
    }

    function clampHeight({ x, y, z }: Vector3) {
        if (y >= highest + 2) return y;

        return Math.max(y, getHeight(x, z) + 2);
    }

    return { register, getHeight, clampHeight };
}

export type Ground = ReturnType<typeof createGround>;
