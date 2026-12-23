import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CameraControlsImpl } from '@react-three/drei';
import { MathUtils, type Fog } from 'three';
import { CAMERA_DISTANCE } from '@/views/NewMap/components/Map/Scene/cameraConfig';

const NEAR = [20, 3000] as const;
const FAR = [1000, 9000] as const;

export function FogController() {
    const fogRef = useRef<Fog>(null);

    useFrame(({ controls }) => {
        if (!fogRef.current || !(controls instanceof CameraControlsImpl))
            return;

        const t = MathUtils.clamp(
            MathUtils.inverseLerp(50, CAMERA_DISTANCE.max, controls.distance),
            0,
            1,
        );

        fogRef.current.near = MathUtils.lerp(...NEAR, t);
        fogRef.current.far = MathUtils.lerp(...FAR, t);
    });

    return (
        <fog ref={fogRef} attach="fog" args={['#a8daee', NEAR[0], FAR[0]]} />
    );
}
