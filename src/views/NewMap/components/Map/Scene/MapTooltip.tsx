import { useRef } from 'react';
import type { CardInfo } from '@/app/lib/types/types';
import Button from '@/components/ui/Button';
import { preloadFirstImage } from '@/components/MediaVariant/mediaImage';
import { useLanguage } from '@/hooks/useLanguage';
import { usePressOutside } from '@/hooks/usePressOutside';

interface MapTooltipProps {
    card: CardInfo | undefined;
    onOpenCard: (card: CardInfo) => void;
    onDismiss: () => void;
}

export function MapTooltip({ card, onOpenCard, onDismiss }: MapTooltipProps) {
    const { t } = useLanguage();
    const ref = useRef<HTMLDivElement>(null);

    usePressOutside(ref, onDismiss);

    if (!card) return null;

    preloadFirstImage(card.media);

    return (
        <div
            ref={ref}
            className="bg-gradient-3 text-neutral-4 absolute top-[calc(50%+10px)] left-[calc(50%+10px)] z-[100] w-[300px] -translate-x-1/2 p-6 shadow-lg md:w-[440px] md:translate-x-1 md:p-10"
        >
            <div className="grid gap-5">
                <p className="text-[14px]/[130%] tracking-[-3%] md:text-[20px]/[130%]">
                    {card.short_description}
                </p>
                <Button className="w-fit" onClick={() => onOpenCard(card)}>
                    {t('Узнать больше', 'Learn more')}
                </Button>
            </div>
        </div>
    );
}
