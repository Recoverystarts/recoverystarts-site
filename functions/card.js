// GET /card: the address inside the QR code on the printed cards (/share/). It only sends the phone on, so where a card leads can
// change here without printing new cards. An Android phone goes to the app's Play listing (marked so Play Console counts the cards);
// every other phone goes to /app/, which opens the map. The iPhone app's address goes in here when there is one.
const PLAY = "https://play.google.com/store/apps/details?id=org.autogrow.meetingfinder&referrer=" + encodeURIComponent("utm_source=card&utm_medium=print");
const PAGE = "https://recoverystarts.com/app/?utm_source=card&utm_medium=print";
const PREVIEW = /bot|crawl|spider|facebookexternalhit|WhatsApp|preview/i;

export function onRequestGet({ request }) {
  const ua = request.headers.get("user-agent") || "";
  const to = /Android/i.test(ua) && !PREVIEW.test(ua) ? PLAY : PAGE;
  return new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store", Vary: "User-Agent" } });
}
