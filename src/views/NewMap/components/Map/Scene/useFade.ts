import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const FADE_SECONDS = 0.4;

export function useFade(isShown: () => boolean) {
    const progress = useRef(0);
    const fade = useRef(0);
    const [visible, setVisible] = useState(false);

    useFrame((_, delta) => {
        const step = delta / FADE_SECONDS;
        const next = isShown()
            ? Math.min(1, progress.current + step)
            : Math.max(0, progress.current - step);

        if (next === progress.current) return;

        progress.current = next;
        fade.current = next * next * (3 - 2 * next);
        setVisible(next > 0);
    });

    return { fade, visible };
}
