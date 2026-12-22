import { useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Billboard, useCursor } from '@react-three/drei';
import {
    HOTSPOT_VISIBLE_DISTANCE,
    type Vec3,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';
import { useFade } from '@/views/NewMap/components/Map/Scene/useFade';

type MarkerProps = {
    position: Vec3;
    disabled: boolean;
    onSelect: () => void;
};

const SPHERE = new THREE.SphereGeometry(1, 16, 16);
const GLOW_OPACITY = 0.3;
const PIN_DATA = { pin: true };

const isPin = (hit: THREE.Intersection) => hit.object.userData.pin === true;

export const pinsFirst = (hits: THREE.Intersection[]) => [
    ...hits.filter(isPin),
    ...hits.filter(hit => !isPin(hit)),
];

const markerScale = (distance: number, min: number, base: number) =>
    Math.max(min, distance / 25) * base;

function useCameraDistance(
    position: Vec3,
    onFrame: (distance: number) => void,
) {
    const center = useMemo(() => new THREE.Vector3(...position), [position]);

    useFrame(({ camera }) => onFrame(camera.position.distanceTo(center)));
}

function useMarkerPointer({ disabled, onSelect }: MarkerProps) {
    const canvas = useThree(state => state.gl.domElement);
    const [hovered, setHovered] = useState(false);

    useCursor(hovered, 'pointer', 'inherit', canvas);

    return {
        hovered,
        handlers: {
            onClick: (event: ThreeEvent<MouseEvent>) => {
                event.stopPropagation();

                if (!disabled) onSelect();
            },
            onPointerOver: (event: ThreeEvent<PointerEvent>) => {
                event.stopPropagation();

                if (!disabled) setHovered(true);
            },
            onPointerOut: () => setHovered(false),
        },
    };
}

function GlowSpheres({
    hovered,
    fade,
}: {
    hovered: boolean;
    fade: RefObject<number>;
}) {
    const glow = useRef<THREE.MeshStandardMaterial>(null);
    const core = useRef<THREE.MeshStandardMaterial>(null);

    useFrame(() => {
        if (glow.current) glow.current.opacity = GLOW_OPACITY * fade.current;

        if (core.current) core.current.opacity = fade.current;
    });

    return (
        <>
            <mesh scale={2} geometry={SPHERE}>
                <meshStandardMaterial
                    ref={glow}
                    color={'#FFFFFF'}
                    transparent
                    opacity={GLOW_OPACITY}
                    depthWrite={false}
                    emissive={'#FFFFFF'}
                    emissiveIntensity={hovered ? 1 : 0.2}
                />
            </mesh>

            <mesh geometry={SPHERE}>
                <meshStandardMaterial
                    ref={core}
                    color={'#FFFFFF'}
                    transparent
                    depthWrite={false}
                    emissive={'#FFFFFF'}
                    emissiveIntensity={hovered ? 2 : 0.5}
                />
            </mesh>
        </>
    );
}

export function IconMarker({
    icon,
    ...props
}: MarkerProps & { icon: THREE.Texture | null }) {
    const ref = useRef<THREE.Group>(null);
    const { handlers } = useMarkerPointer(props);

    useCameraDistance(props.position, distance => {
        ref.current?.scale.setScalar(markerScale(distance, 0.5, 0.15) * 5);
    });

    return (
        <group ref={ref} position={props.position}>
            <Billboard>
                <mesh
                    position={[0, icon ? 0 : 0.26, 0]}
                    renderOrder={1}
                    userData={PIN_DATA}
                    {...handlers}
                >
                    {icon ? (
                        <planeGeometry args={[1, 1]} />
                    ) : (
                        <circleGeometry args={[0.22, 24]} />
                    )}
                    <meshBasicMaterial
                        key={icon ? 'icon' : 'circle'}
                        map={icon}
                        transparent
                        side={THREE.DoubleSide}
                        depthWrite={false}
                    />
                </mesh>
            </Billboard>
        </group>
    );
}

export function HotspotMarker(props: MarkerProps) {
    const ref = useRef<THREE.Group>(null);
    const near = useRef(false);
    const { fade, visible } = useFade(() => near.current);
    const { hovered, handlers } = useMarkerPointer(props);

    useCameraDistance(props.position, distance => {
        near.current = distance <= HOTSPOT_VISIBLE_DISTANCE;
        ref.current?.scale.setScalar(markerScale(distance, 0.5, 0.15));
    });

    if (!visible) return null;

    return (
        <group ref={ref} position={props.position}>
            <GlowSpheres hovered={hovered} fade={fade} />

            <mesh scale={3} geometry={SPHERE} visible={false} {...handlers} />
        </group>
    );
}

export function PlaceMarker({
    position,
    shown,
}: {
    position: Vec3;
    shown: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const { fade, visible } = useFade(() => shown);

    useCameraDistance(position, distance => {
        ref.current?.scale.setScalar(markerScale(distance, 1, 0.1));
    });

    if (!visible) return null;

    return (
        <group ref={ref} position={position}>
            <GlowSpheres hovered={false} fade={fade} />
        </group>
    );
}
