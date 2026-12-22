import { useCallback, useState } from 'react';
import type { Vector3 } from 'three';
import {
    CAMERA_DEFAULT,
    DETAIL_MODE_DISTANCE,
    type Vec3,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';

const OVERVIEW_TOLERANCE = 100;

const isNear = (point: Vector3, [x, y, z]: Vec3) =>
    Math.abs(point.x - x) < OVERVIEW_TOLERANCE &&
    Math.abs(point.y - y) < OVERVIEW_TOLERANCE &&
    Math.abs(point.z - z) < OVERVIEW_TOLERANCE;

export function useCameraView() {
    const [detail, setDetail] = useState(false);
    const [atOverview, setAtOverview] = useState(true);
    const [moving, setMoving] = useState(false);

    const handleChange = useCallback((position: Vector3, target: Vector3) => {
        setDetail(position.distanceTo(target) < DETAIL_MODE_DISTANCE);
        setAtOverview(
            isNear(position, CAMERA_DEFAULT.position) &&
                isNear(target, CAMERA_DEFAULT.target),
        );
    }, []);

    return {
        detail,
        atOverview,
        moving,
        onChange: handleChange,
        onMovingChange: setMoving,
    };
}
