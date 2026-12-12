// إرسال جميع صفحات الموقع إلى IndexNow (Bing / Yandex / Seznam) بعد النشر
const HOST = 'jadelrablaw.vercel.app';
const KEY = '9badad61c86240aea9bc86bcf95f23b7';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/about`,
  `https://${HOST}/specialties`,
  `https://${HOST}/specialties/appeals`,
  `https://${HOST}/specialties/real-estate`,
  `https://${HOST}/specialties/contracts-civil`,
  `https://${HOST}/specialties/business-commercial`,
  `https://${HOST}/specialties/administrative`,
  `https://${HOST}/specialties/labor`,
  `https://${HOST}/articles`,
  `https://${HOST}/faq`,
  `https://${HOST}/contact`,
  `https://${HOST}/privacy-policy`,
  `https://${HOST}/terms`,
];

async function submit() {
  const res = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: URL_LIST,
    }),
  });
  console.log('IndexNow HTTP Status:', res.status, res.statusText);
  const text = await res.text();
  if (text) console.log('Response:', text);
}

submit().catch((err) => {
  console.error(err);
  process.exit(1);
});
