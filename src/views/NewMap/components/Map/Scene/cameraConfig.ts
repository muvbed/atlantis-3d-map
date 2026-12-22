export type Vec3 = [number, number, number];

export type CameraView = { position: Vec3; target: Vec3 };

export const CAMERA_DEFAULT: CameraView = {
    position: [-1963.1, 1378.5, 1386.2],
    target: [-1073.9, 48.0, 186.5],
};

export const CAMERA_LENS = { fov: 45, near: 1, far: 10000 };

export const CAMERA_DISTANCE = { min: 2, max: 2000 };

export const DETAIL_MODE_DISTANCE = 250;

export const HIGH_TEXTURE_LOAD_DISTANCE = 200;
export const HIGH_TEXTURE_UNLOAD_DISTANCE = 300;

export const HOTSPOT_VISIBLE_DISTANCE = 500;

export const DEFAULT_ZOOM_DISTANCE = 10;
