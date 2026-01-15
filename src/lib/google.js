export async function searchPlaces({ lat, lng, query }) {
  const res = await fetch(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": process.env.GOOGLE_API_KEY,
        "X-Goog-FieldMask":
          "places.displayName,places.formattedAddress,places.rating,places.location",
      },
      body: JSON.stringify({
        textQuery: query,
        locationBias: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius: 3000,
          },
        },
      }),
    }
  );

  if (!res.ok) {
    console.error(await res.text());
    return [];
  }

  const data = await res.json();
  return data.places || [];
}
