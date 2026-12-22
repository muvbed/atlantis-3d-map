import { useCallback, useState } from 'react';
import { supportsMap } from '@/views/NewMap/components/Map/Scene/tiles/limits';

type WebGLSupport =
    | { status: 'checking' | 'unavailable' | 'ready' }
    | { status: 'textures-too-small'; maxTextureSize: number };

function readMaxTextureSize(
    canvas: HTMLCanvasElement,
    attributes: WebGLContextAttributes,
): number | null {
    try {
        const gl = canvas.getContext('webgl2', attributes);

        return gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : null;
    } catch (error) {
        console.error('WebGL 2 initialization failed', error);

        return null;
    }
}

function toSupport(maxTextureSize: number | null | undefined): WebGLSupport {
    if (maxTextureSize === undefined) return { status: 'checking' };

    if (maxTextureSize === null) return { status: 'unavailable' };

    if (!supportsMap(maxTextureSize))
        return { status: 'textures-too-small', maxTextureSize };

    return { status: 'ready' };
}

export function useWebGLSupport(attributes: WebGLContextAttributes) {
    const [maxTextureSize, setMaxTextureSize] = useState<number | null>();

    const canvasRef = useCallback(
        (canvas: HTMLCanvasElement | null) => {
            if (canvas && maxTextureSize === undefined)
                setMaxTextureSize(readMaxTextureSize(canvas, attributes));
        },
        [attributes, maxTextureSize],
    );

    return { canvasRef, support: toSupport(maxTextureSize) };
}
