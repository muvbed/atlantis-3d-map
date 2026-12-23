import { ErrorBoundary } from 'react-error-boundary';

import { MapFailure } from '@/views/NewMap/components/Map/MapFailure';
import Scene from '@/views/NewMap/components/Map/Scene';

import type { CardsInfo } from '@/app/lib/types/types';

interface MapProps {
    mapCardsData?: CardsInfo;
}

const Map = ({ mapCardsData }: MapProps) => (
    <div className="h-dvh w-screen">
        <ErrorBoundary fallback={<MapFailure />}>
            <Scene mapCardsData={mapCardsData} />
        </ErrorBoundary>
    </div>
);

export default Map;
