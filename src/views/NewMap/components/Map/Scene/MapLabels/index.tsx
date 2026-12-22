import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import type { MeshBasicMaterial } from 'three';
import config from '@/views/NewMap/components/Map/Scene/MapLabels/config';
import { useLanguage } from '@/hooks/useLanguage';
import { useFade } from '@/views/NewMap/components/Map/Scene/useFade';

const LABEL_OPACITY = 0.75;

const MapLabels = ({ shown }: { shown: boolean }) => {
    const { t } = useLanguage();
    const materials = useRef<MeshBasicMaterial[]>([]);
    const { fade, visible } = useFade(() => shown);

    useFrame(() => {
        for (const material of materials.current)
            material.opacity = LABEL_OPACITY * fade.current;
    });

    if (!visible) return null;

    return (
        <>
            {config.map((item, index) => (
                <Text
                    position={item.position}
                    rotation={[-Math.PI / 2, 0, item.rotation]}
                    fontSize={item.size}
                    font={'/TT-Travels-Text-Regular.ttf'}
                    color="#FFFFFF"
                    anchorX="center"
                    anchorY="middle"
                    key={index}
                >
                    {t(item.text.ru, item.text.en)}
                    <meshBasicMaterial
                        ref={material => {
                            if (material) materials.current[index] = material;
                        }}
                        color="#FFFFFF"
                        transparent
                        opacity={0}
                    />
                </Text>
            ))}
        </>
    );
};

export default MapLabels;
