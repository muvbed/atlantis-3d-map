import { useState } from 'react';

function readMaxTextureSize(canvas: HTMLCanvasElement): number | null {
    try {
        const gl = canvas.getContext('webgl2', {
            powerPreference: 'high-performance',
        });

        return gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : null;
    } catch (error) {
        console.error('WebGL 2 initialization failed', error);

        return null;
    }
}

export function useMaxTextureSize() {
    const [maxTextureSize, setMaxTextureSize] = useState<number | null>();

    const canvasRef = (canvas: HTMLCanvasElement | null) => {
        if (canvas && maxTextureSize === undefined)
            setMaxTextureSize(readMaxTextureSize(canvas));
    };

    return { canvasRef, maxTextureSize };
}
