const FALLBACK_GOOGLE_MAPS_PROFILE = {
  rating: 5,
  userRatingCount: 1,
  googleMapsUri: 'https://maps.google.com/maps?cid=12356417319018489130',
  reviews: [],
  source: 'google_maps_profile',
};

const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 ساعة لحفظ الرصيد المجاني
let cachedResult = null;
let cachedAt = 0;

export async function getGoogleReviews() {
  const now = Date.now();
  if (cachedResult && now - cachedAt < CACHE_TTL_MS) {
    return cachedResult;
  }

  const serpApiKey = process.env.SERPAPI_KEY;
  const googleApiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID || 'ChIJGbLxRgBlNhQRKuWUpBXQeqs';

  // 1) الأولوية لـ SerpApi (مجاني بدون فيزا، يرجع الاسم والتعليق والتقييم)
  if (serpApiKey) {
    try {
      const url = `https://serpapi.com/search.json?engine=google_maps_reviews&place_id=${encodeURIComponent(
        placeId
      )}&hl=ar&api_key=${encodeURIComponent(serpApiKey)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const rating = Number(data?.place_info?.rating || 5);
        const userRatingCount = Number(data?.place_info?.reviews || 0);
        const rawReviews = Array.isArray(data?.reviews) ? data.reviews : [];

        if (userRatingCount > 0 || rawReviews.length > 0) {
          const reviews = rawReviews
            .map((r) => ({
              author: r?.user?.name || 'عميل موثق',
              rating: Number(r?.rating || 5),
              // تفضيل النص الأصلي للعميل قبل أي ترجمة آلية من جوجل
              text: String(r?.extracted_snippet?.original || r?.snippet || '').trim(),
              relativeTime: r?.date || '',
            }))
            .filter((r) => r.rating >= 4 && r.text.length > 0)
            .slice(0, 3);

          const result = {
            rating,
            userRatingCount: userRatingCount || reviews.length || 1,
            googleMapsUri: FALLBACK_GOOGLE_MAPS_PROFILE.googleMapsUri,
            reviews,
            source: 'serpapi',
          };
          cachedResult = result;
          cachedAt = now;
          return result;
        }
      }
    } catch (err) {
      console.warn('SerpApi reviews fetch warning:', err.message);
    }
  }

  // 2) بديل Google Places API (في حال إضافته مستقبلاً)
  if (googleApiKey) {
    try {
      const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=ar`;
      const res = await fetch(url, {
        headers: {
          'X-Goog-Api-Key': googleApiKey,
          'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri',
        },
      });

      if (res.ok) {
        const data = await res.json();
        const userRatingCount = Number(data.userRatingCount || 0);
        const rating = Number(data.rating || 0);

        if (userRatingCount && rating) {
          const reviews = Array.isArray(data.reviews)
            ? data.reviews
                .map((r) => ({
                  author: r?.authorAttribution?.displayName || 'عميل موثق',
                  rating: Number(r?.rating || 5),
                  text: String(r?.text?.text || '').trim(),
                  relativeTime: r?.relativePublishTimeDescription || '',
                }))
                .filter((r) => r.rating >= 4 && r.text.length > 0)
                .slice(0, 3)
            : [];

          const result = {
            rating,
            userRatingCount,
            googleMapsUri: data.googleMapsUri || FALLBACK_GOOGLE_MAPS_PROFILE.googleMapsUri,
            reviews,
            source: 'places_api',
          };
          cachedResult = result;
          cachedAt = now;
          return result;
        }
      }
    } catch (err) {
      console.warn('Google Places reviews fetch fallback:', err.message);
    }
  }

  return FALLBACK_GOOGLE_MAPS_PROFILE;
}
