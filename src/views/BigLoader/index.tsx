'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import s from '@/views/BigLoader/index.module.css';

const BigLoader = () => {
    const [count, setCount] = useState(0);
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        let tick = 0;
        const interval = setInterval(() => {
            tick += 1;
            setCount(tick);

            if (tick >= 100) clearInterval(interval);
        }, 25);

        return () => clearInterval(interval);
    }, []);

    if (hidden) return null;

    const done = count === 100;

    return (
        <div
            className={clsx(s.loader, done && s.leave)}
            onTransitionEnd={event => {
                if (event.target === event.currentTarget) setHidden(true);
            }}
        >
            <h2
                className={clsx(
                    'font-backwards !leading-[0.55] tracking-[-3%] md:mb-[50px]',
                    count >= 50 && !done && s.half,
                    done && s.full,
                )}
            >
                {count}%
            </h2>
        </div>
    );
};

export default BigLoader;
