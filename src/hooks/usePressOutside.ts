import { useEffect, type RefObject } from 'react';

export function usePressOutside(
    ref: RefObject<Element | null>,
    onPressOutside: () => void,
) {
    useEffect(() => {
        const handlePress = (event: PointerEvent) => {
            if (!ref.current?.contains(event.target as Node)) onPressOutside();
        };

        document.addEventListener('pointerdown', handlePress, true);

        return () =>
            document.removeEventListener('pointerdown', handlePress, true);
    }, [ref, onPressOutside]);
}
