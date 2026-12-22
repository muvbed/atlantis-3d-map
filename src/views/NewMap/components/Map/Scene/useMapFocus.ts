import { useCallback, useState, type RefObject } from 'react';
import type { CameraControlsHandle } from '@/views/NewMap/components/Map/Scene/CameraControls';
import {
    CAMERA_DEFAULT,
    type CameraView,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';

export function useMapFocus(camera: RefObject<CameraControlsHandle | null>) {
    const [flying, setFlying] = useState(false);
    const [slug, setSlug] = useState<string | null>(null);
    const clear = useCallback(() => setSlug(null), []);

    const flyTo = async (view: CameraView, target: string | null = null) => {
        clear();
        setFlying(true);
        await camera.current?.flyTo(view);
        setFlying(false);
        setSlug(target);
    };

    return {
        flying,
        slug,
        flyTo,
        reset: () => flyTo(CAMERA_DEFAULT),
        clear,
    };
}
