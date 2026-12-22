import type { FC } from 'react';
import { useTexture } from '@react-three/drei';
import { Euler, Vector3, type Texture } from 'three';
import { ErrorBoundary } from 'react-error-boundary';
import {
    objects,
    places,
    type MapObject,
} from '@/views/NewMap/components/Map/Scene/MapPoints/config';
import {
    HotspotMarker,
    IconMarker,
    PlaceMarker,
} from '@/views/NewMap/components/Map/Scene/MapPoints/markers';
import {
    DEFAULT_ZOOM_DISTANCE,
    type CameraView,
} from '@/views/NewMap/components/Map/Scene/cameraConfig';

interface MarkersProps {
    disabled: boolean;
    onSelect: (view: CameraView, slug: string) => void;
}

interface MapPointsProps extends MarkersProps {
    showPlaces: boolean;
}

const ICON_URL = '/map-point.png';

const viewOf = ({
    position,
    rotation,
    zoomDistance = DEFAULT_ZOOM_DISTANCE,
}: MapObject): CameraView => {
    const { x, y, z } = new Vector3(0, 0, -1)
        .applyEuler(new Euler(...rotation))
        .multiplyScalar(zoomDistance)
        .add(new Vector3(...position));

    return { position: [x, y, z], target: position };
};

function Markers({
    disabled,
    onSelect,
    icon,
}: MarkersProps & { icon: Texture | null }) {
    return objects.map((point, index) => {
        const props = {
            position: point.position,
            disabled,
            onSelect: () => onSelect(viewOf(point), point.slug),
        };

        return point.highOnly ? (
            <HotspotMarker key={index} {...props} />
        ) : (
            <IconMarker key={index} {...props} icon={icon} />
        );
    });
}

function IconMarkers(props: MarkersProps) {
    const icon = useTexture(ICON_URL);

    return <Markers {...props} icon={icon} />;
}

const MapPoints: FC<MapPointsProps> = ({ showPlaces, ...props }) => (
    <>
        <ErrorBoundary fallback={<Markers {...props} icon={null} />}>
            <IconMarkers {...props} />
        </ErrorBoundary>
        {places.map((position, index) => (
            <PlaceMarker key={index} position={position} shown={showPlaces} />
        ))}
    </>
);

export default MapPoints;
