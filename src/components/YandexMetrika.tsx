import Image from 'next/image';
import Script from 'next/script';

const COUNTER_ID = 103585614;

const YandexMetrika = () => {
    return (
        <>
            <Script id="yandex-metrika" strategy="afterInteractive">
                {`
                    (function(m,e,t,r,i,k,a){
                      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                      m[i].l=1*new Date();
                      for (var j = 0; j < document.scripts.length; j++) {
                        if (document.scripts[j].src === r) { return; }
                      }
                      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
                    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=${COUNTER_ID}', 'ym');

                    ym(${COUNTER_ID}, 'init', {
                      clickmap: true,
                      trackLinks: true,
                      accurateTrackBounce: true,
                      webvisor: true,
                      ecommerce: "dataLayer"
                    });
                `}
            </Script>
            <noscript>
                <div>
                    <Image
                        src={`https://mc.yandex.ru/watch/${COUNTER_ID}`}
                        width={1}
                        height={1}
                        unoptimized
                        loading="eager"
                        style={{ position: 'absolute', left: '-9999px' }}
                        alt=""
                    />
                </div>
            </noscript>
        </>
    );
};

export default YandexMetrika;
