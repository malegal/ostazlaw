export async function getGoogleReviews() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return null;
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
      return null;
    }

    const data = await res.json();
    const userRatingCount = Number(data.userRatingCount || 0);
    const rating = Number(data.rating || 0);

    if (!userRatingCount || !rating) {
      return null;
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
      googleMapsUri: data.googleMapsUri || 'https://maps.app.goo.gl/inYTfr9Js78JwXqx5',
      reviews,
    };
  } catch (err) {
    console.warn('Google Reviews fetch skipped:', err.message);
    return null;
  }
}
