import '../styles/globals.css';
import Script from 'next/script';
import { Amiri, Playfair_Display, Montserrat, IBM_Plex_Sans_Arabic } from 'next/font/google';

// خط النصوص العربية الثانوية والوصفية + القائمة
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '700'],
  variable: '--font-body-ar',
  display: 'swap',
  preload: false,
});

// خط الـHero والعناوين الرئيسية
const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-serif',
  display: 'swap',
  preload: true,
});

// خط الشعار النصي لعلامة JAD ELRAB
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-display',
  display: 'swap',
  preload: false,
});

// خط النصوص الإنجليزية الثانوية
const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-eng',
  display: 'swap',
  preload: false,
});

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function MyApp({ Component, pageProps }) {
  return (
    <main
      className={`app-shell ${ibmPlexSansArabic.variable} ${amiri.variable} ${playfair.variable} ${montserrat.variable}`}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      {process.env.NODE_ENV === 'production' && (
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      )}
      {GA_ID && (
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
    </main>
  );
}

export default MyApp;
