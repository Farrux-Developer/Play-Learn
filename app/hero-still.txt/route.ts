import { stillMarkup } from "#hero-still";

// The hero's picture on its own, made by the build: what components/hero/hero-still.tsx asks for
// when a visitor comes to the home page by a link inside the site. Plain text, so that nobody opens
// it as a page.
export function GET() {
  return new Response(stillMarkup(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
