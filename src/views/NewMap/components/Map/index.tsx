import type { FC } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { MapFailure } from '@/views/NewMap/components/Map/MapFailure';
import Scene from '@/views/NewMap/components/Map/Scene';

import type { CardsInfo } from '@/app/lib/types/types';

interface MapProps {
    mapCardsData: CardsInfo | null;
}

const Map: FC<MapProps> = ({ mapCardsData }) => (
    <div className="h-screen w-screen">
        <ErrorBoundary fallback={<MapFailure />}>
            <Scene mapCardsData={mapCardsData} />
        </ErrorBoundary>
    </div>
);

export default Map;
