import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';

import '@/assets/styles/globals.css';
import YandexMetrika from '@/components/YandexMetrika';
import BigLoader from '@/views/BigLoader';

const travels = localFont({
    src: '../assets/fonts/TT-Travels-Text-Regular.ttf',
    weight: '400',
    variable: '--travels',
});

const backwards = localFont({
    src: '../assets/fonts/TT-Backwards-Sans-Bold.ttf',
    weight: '700',
    variable: '--backwards',
});

export const metadata: Metadata = {
    title: 'Атлантис',
    description: 'Интерактивная 3D-карта предприятий Атлантис',
    metadataBase: new URL('https://atlantis.devgolive.online/'),
};

export default function RootLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    return (
        <html lang="ru" className={`${travels.variable} ${backwards.variable}`}>
            <body>
                <BigLoader />
                <main className="min-h-[100vh]">{children}</main>
                <YandexMetrika />
            </body>
        </html>
    );
}
