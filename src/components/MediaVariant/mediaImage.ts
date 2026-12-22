import { preload } from 'react-dom';
import { getImageProps } from 'next/image';

import type { PageMedia } from '@/app/lib/types/types';

export const MEDIA_IMAGE_SIZES =
    '(min-width: 1280px) 1110px, (min-width: 768px) 688px, 100vw';

export const preloadFirstImage = (media: PageMedia[]) => {
    const src = media[0]?.image;

    if (!src) return;

    const { props } = getImageProps({
        src,
        alt: '',
        fill: true,
        sizes: MEDIA_IMAGE_SIZES,
    });

    preload(props.src, {
        as: 'image',
        imageSrcSet: props.srcSet,
        imageSizes: props.sizes,
        fetchPriority: 'high',
    });
};
