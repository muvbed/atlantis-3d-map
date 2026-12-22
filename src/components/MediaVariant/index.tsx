import { useState, type FC } from 'react';
import Image from 'next/image';

import type { PageMedia } from '@/app/lib/types/types';
import { useLanguage } from '@/hooks/useLanguage';

import SliderComponent from '@/components/Slider';
import { MEDIA_IMAGE_SIZES } from '@/components/MediaVariant/mediaImage';

interface MediaVariantProps {
    mediaContent: PageMedia[];
}

interface SlideImageProps {
    src: string;
    alt: string;
    preload: boolean;
}

const toSlides = (media: PageMedia[]): PageMedia[] => {
    const [item] = media;

    if (media.length !== 1 || !item.image || !item.video) return media;

    return [
        { ...item, video: '' },
        { ...item, image: '' },
    ];
};

const SlideImage = ({ src, alt, preload }: SlideImageProps) => {
    const [loaded, setLoaded] = useState(false);
    const [direct, setDirect] = useState(false);

    return (
        <Image
            src={src}
            alt={alt}
            fill
            sizes={MEDIA_IMAGE_SIZES}
            preload={preload}
            unoptimized={direct}
            onLoad={() => setLoaded(true)}
            onError={() => setDirect(true)}
            className={`object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
    );
};

const MediaVariant: FC<MediaVariantProps> = ({ mediaContent }) => {
    const { t } = useLanguage();
    const slides = toSlides(mediaContent);

    const renderSlide = (item: PageMedia, index: number) => (
        <div key={index} className="h-full w-full">
            {item.image ? (
                <div className="bg-neutral-4-opacity-10 relative h-full w-full">
                    <SlideImage
                        src={item.image}
                        alt={item.alt}
                        preload={index === 0}
                    />
                </div>
            ) : (
                <video
                    className="h-full w-full object-cover"
                    muted
                    autoPlay
                    loop
                    playsInline
                    preload="auto"
                >
                    <source src={item.video} type="video/mp4" />
                    {t(
                        'Ваш браузер не поддерживает видео.',
                        'Your browser does not support video.',
                    )}
                </video>
            )}
        </div>
    );

    return (
        <div className="absolute inset-0 overflow-hidden">
            {slides.length > 1 ? (
                <SliderComponent>{slides.map(renderSlide)}</SliderComponent>
            ) : (
                slides.length === 1 && renderSlide(slides[0], 0)
            )}
        </div>
    );
};

export default MediaVariant;
