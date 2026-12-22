import {
    useCallback,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type Ref,
} from 'react';
import {
    CameraControls as DreiCameraControls,
    CameraControlsImpl,
} from '@react-three/drei';
import { Vector3 } from 'three';
import type { Ground } from '@/views/NewMap/components/Map/Scene/ground';
import {
    CAMERA_DEFAULT,
    CAMERA_DISTANCE,
    type CameraView,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';

const { ACTION } = CameraControlsImpl;

const SMOOTH_TIME = 0.1;
const FLIGHT_SMOOTH_TIME = 0.08;
const DRAGGING_SMOOTH_TIME = 0.06;
const MAX_FRAME_TIME = 0.1;

const MOUSE_BUTTONS = {
    left: ACTION.SCREEN_PAN,
    middle: ACTION.DOLLY,
    right: ACTION.ROTATE,
    wheel: ACTION.DOLLY,
};

const TOUCHES = {
    one: ACTION.TOUCH_ROTATE,
    two: ACTION.TOUCH_DOLLY_SCREEN_PAN as CameraControlsImpl['touches']['two'],
    three: ACTION.NONE,
};

const lookAt = new Vector3();
const changeTarget = new Vector3();

class GroundedControls extends CameraControlsImpl {
    ground: Ground | null = null;

    override update(delta: number) {
        const updated = super.update(Math.min(delta, MAX_FRAME_TIME));
        const { position } = this.camera;
        const height = this.ground?.clampHeight(position) ?? position.y;

        if (height === position.y) return updated;

        this.getTarget(lookAt, false);
        void this.setLookAt(
            position.x,
            height,
            position.z,
            lookAt.x,
            lookAt.y,
            lookAt.z,
        );

        return super.update(0);
    }
}

export interface CameraControlsHandle {
    flyTo(view: CameraView): Promise<void>;
}

interface CameraControlsProps {
    ref: Ref<CameraControlsHandle>;
    ground: Ground;
    onChange: (position: Vector3, target: Vector3) => void;
    onMovingChange: (moving: boolean) => void;
}

export function CameraControls({
    ref,
    ground,
    onChange,
    onMovingChange,
}: CameraControlsProps) {
    const controlsRef = useRef<GroundedControls>(null);

    useLayoutEffect(() => {
        void controlsRef.current?.setLookAt(
            ...CAMERA_DEFAULT.position,
            ...CAMERA_DEFAULT.target,
        );
    }, []);

    useLayoutEffect(() => {
        if (controlsRef.current) controlsRef.current.ground = ground;
    }, [ground]);

    useImperativeHandle(
        ref,
        () => ({
            async flyTo(view) {
                const controls = controlsRef.current;

                if (!controls) return;

                const position = new Vector3(...view.position);

                position.y = ground.clampHeight(position);
                onMovingChange(true);
                controls.enabled = false;
                controls.smoothTime = FLIGHT_SMOOTH_TIME;

                const arrival = controls.setLookAt(
                    position.x,
                    position.y,
                    position.z,
                    ...view.target,
                    true,
                );

                controls.normalizeRotations();
                await arrival;
                controls.smoothTime = SMOOTH_TIME;
                controls.enabled = true;
                onMovingChange(false);
            },
        }),
        [ground, onMovingChange],
    );

    const handleChange = useCallback(() => {
        const controls = controlsRef.current;

        if (controls)
            onChange(
                controls.camera.position,
                controls.getTarget(changeTarget, false),
            );
    }, [onChange]);

    return (
        <DreiCameraControls
            ref={controlsRef}
            impl={GroundedControls}
            makeDefault
            minDistance={CAMERA_DISTANCE.min}
            maxDistance={CAMERA_DISTANCE.max}
            minPolarAngle={Math.PI * 0.03}
            maxPolarAngle={Math.PI * 0.45}
            smoothTime={SMOOTH_TIME}
            draggingSmoothTime={DRAGGING_SMOOTH_TIME}
            dollySpeed={0.8}
            mouseButtons={MOUSE_BUTTONS}
            touches={TOUCHES}
            onChange={handleChange}
            onStart={() => onMovingChange(true)}
            onEnd={() => onMovingChange(false)}
        />
    );
}
