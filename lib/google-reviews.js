const FALLBACK_GOOGLE_MAPS_PROFILE = {
  rating: 5,
  userRatingCount: 1,
  googleMapsUri: 'https://maps.google.com/maps?cid=12356417319018489130',
  reviews: [],
  source: 'google_maps_profile',
};

export async function getGoogleReviews() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID || 'ChIJGbLxRgBlNhQRKuWUpBXQeqs';

  if (!apiKey) {
    return FALLBACK_GOOGLE_MAPS_PROFILE;
  }

  try {
    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=ar`;
    const res = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri',
      },
    });

    if (!res.ok) {
      return FALLBACK_GOOGLE_MAPS_PROFILE;
    }

    const data = await res.json();
    const userRatingCount = Number(data.userRatingCount || 0);
    const rating = Number(data.rating || 0);

    if (!userRatingCount || !rating) {
      return FALLBACK_GOOGLE_MAPS_PROFILE;
    }

    const reviews = Array.isArray(data.reviews)
      ? data.reviews
          .filter((r) => r?.text?.text && Number(r?.rating || 0) >= 4)
          .slice(0, 3)
          .map((r) => ({
            author: r.authorAttribution?.displayName || 'عميل موثق',
            rating: Number(r.rating || 5),
            text: r.text.text,
            relativeTime: r.relativePublishTimeDescription || '',
          }))
      : [];

    return {
      rating,
      userRatingCount,
      googleMapsUri: data.googleMapsUri || FALLBACK_GOOGLE_MAPS_PROFILE.googleMapsUri,
      reviews,
      source: 'places_api',
    };
  } catch (err) {
    console.warn('Google Reviews fetch fallback:', err.message);
    return FALLBACK_GOOGLE_MAPS_PROFILE;
  }
}
