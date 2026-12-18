import '../styles/globals.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/700.css';
import Script from 'next/script';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { trackPageView } from '../lib/analytics';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const isPrivateClientRoute = router.pathname.startsWith('/client-inquiry');

  useEffect(() => {
    if (!GA_ID || isPrivateClientRoute) return undefined;

    const handleRouteChange = (url) => {
      window.setTimeout(() => trackPageView(`${window.location.origin}${url}`), 0);
    };

    if (window.gtag) trackPageView(window.location.href);
    router.events.on('routeChangeComplete', handleRouteChange);
    return () => router.events.off('routeChangeComplete', handleRouteChange);
  }, [router, isPrivateClientRoute]);

  return (
    <div
      className="app-shell"
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      {process.env.NODE_ENV === 'production' && !isPrivateClientRoute && (
        <>
          <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
          <SpeedInsights />
        </>
      )}
      {GA_ID && !isPrivateClientRoute && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
            onLoad={() => trackPageView(window.location.href)}
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', {
                send_page_view: false,
                allow_google_signals: false,
                allow_ad_personalization_signals: false
              });
            `}
          </Script>
        </>
      )}
      <Component {...pageProps} />
    </div>
  );
}

export default MyApp;
