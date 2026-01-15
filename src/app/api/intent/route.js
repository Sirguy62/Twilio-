import { NextResponse } from "next/server";
import { searchPlaces } from "@/lib/google";
import { INTENT_MAP } from "@/lib/intents";

const RESPONSES = (intent) => [
  `I found some good ${intent}s near you.`,
  `Here are popular ${intent}s around your location.`,
  `These ${intent}s are close by and well rated.`,
];

export async function POST(req) {
  try {
    const { text, location, context = {} } = await req.json();
    const lower = text.toLowerCase();

    let reply = "Can you tell me more?";
    let places = [];
    let newContext = { ...context };

    let detectedIntent = null;

    for (const key in INTENT_MAP) {
      if (lower.includes(key)) {
        detectedIntent = key;
        break;
      }
    }

    if (detectedIntent) {
      newContext.intent = detectedIntent;
      newContext.travelMode = context.travelMode || "driving";

      if (!location) {
        reply = "📍 I need your location to find places nearby.";
      } else {
        const query = INTENT_MAP[detectedIntent].join(" ");

        places = await searchPlaces({
          lat: location.lat,
          lng: location.lng,
          query,
        });

        const responses = RESPONSES(detectedIntent);
        reply = responses[Math.floor(Math.random() * responses.length)];
      }
    }

    return NextResponse.json({
      reply,
      context: newContext,
      places,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { reply: "Something went wrong.", places: [] },
      { status: 500 }
    );
  }
}
