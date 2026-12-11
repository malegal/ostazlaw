import '../styles/globals.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/700.css';
import Script from 'next/script';
import { useRouter } from 'next/router';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const isPrivateClientRoute = router.pathname.startsWith('/client-inquiry');

  return (
    <div
      className="app-shell"
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      {process.env.NODE_ENV === 'production' && !isPrivateClientRoute && (
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      )}
      {GA_ID && !isPrivateClientRoute && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
        </>
      )}
      <Component {...pageProps} />
    </div>
  );
}

export default MyApp;
