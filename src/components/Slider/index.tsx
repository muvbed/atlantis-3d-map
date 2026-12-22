import type { ReactNode } from 'react';
import Slider, { type Settings } from 'react-slick';

import 'slick-carousel/slick/slick.css';

import Chevron from '@/components/ui/Svg/Chevron';

import s from '@/components/Slider/index.module.css';

import { useLanguage } from '@/hooks/useLanguage';

const MOBILE_MAX_WIDTH = 768;

interface ArrowProps {
    direction: 'left' | 'right';
    onClick?: (() => void) | null;
}

const Arrow = ({ direction, onClick }: ArrowProps) => {
    const { t } = useLanguage();

    return (
        <button
            type="button"
            aria-label={
                direction === 'left'
                    ? t('Предыдущий слайд', 'Previous slide')
                    : t('Следующий слайд', 'Next slide')
            }
            disabled={!onClick}
            className={`${s.arrow} ${s[direction]}`}
            onClick={onClick ?? undefined}
        >
            <Chevron />
        </button>
    );
};

const SETTINGS: Settings = {
    infinite: false,
    prevArrow: <Arrow direction="left" />,
    nextArrow: <Arrow direction="right" />,
    responsive: [
        {
            breakpoint: MOBILE_MAX_WIDTH,
            settings: { infinite: true, autoplay: true, autoplaySpeed: 5000 },
        },
    ],
};

const SliderComponent = ({ children }: { children: ReactNode }) => (
    <Slider className={`z-[0] h-full w-full ${s.sliderInner}`} {...SETTINGS}>
        {children}
    </Slider>
);

export default SliderComponent;
