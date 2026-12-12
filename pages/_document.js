import { Html, Head, Main, NextScript } from 'next/document';

export default function Document({ __NEXT_DATA__ }) {
  const isPortal =
    __NEXT_DATA__?.page === '/client-inquiry' ||
    __NEXT_DATA__?.page === '/client-inquiry-result';
  const manifestHref = isPortal ? '/portal.webmanifest' : '/site.webmanifest';

  return (
    <Html lang="ar" dir="rtl">
      <Head>
        <meta name="google-site-verification" content="Uqbjr1w7Q831Lo6JPFEe9_lK86Kp55P79Lwfp1j6EX8" />
        {/* الهوية: favicon وmanifest يستخدمان رمز الموازين وألوان العلامة الحالية دون تغيير الواجهة. */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="manifest" href={manifestHref} />
        <meta name="theme-color" content="#0B1B2B" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
