import { NextResponse } from "next/server";

function buildTwiML(req) {
  const host = req.headers.get("host");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="https://${host}/api/intent" method="POST">
    <Say voice="alice">
      Hello! I can help you find a restaurant.
      What kind of food are you looking for?
    </Say>
  </Gather>
</Response>`;
}

export async function POST(req) {
  return new NextResponse(buildTwiML(req), {
    headers: { "Content-Type": "text/xml" },
  });
}

export async function GET(req) {
  // Allow browser + Twilio testing
  return POST(req);
}
