import { useGLTF } from '@react-three/drei';

export const MAP_MODEL_PATH = '/models/map.glb';

export const BUILDING_MODEL_PATHS = [
    '/models/compl.glb',
    '/models/FoodLim_Build.glb',
    '/models/Frens_Build.glb',
    '/models/bsu1.glb',
    '/models/bsu2.glb',
    '/models/AMilk_Build.glb',
] as const;

export const preloadModels = () => {
    if (typeof window === 'undefined') return;

    for (const modelPath of [MAP_MODEL_PATH, ...BUILDING_MODEL_PATHS])
        useGLTF.preload(modelPath);
};
