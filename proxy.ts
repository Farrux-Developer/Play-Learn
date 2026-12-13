import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

// Sends an address without a language to one: / to /uz, /tracks to /uz/tracks. The language is
// the one in the cookie, which holds what the visitor opened last, or else Uzbek.
export default function proxy(request: NextRequest) {
  // next-intl would ask the browser's own list of languages before settling on the default, and
  // most browsers here are set to Russian or English. The site opens in Uzbek for everyone who
  // has not chosen, so next-intl is told that Uzbek is what the browser asks for.
  const headers = new Headers(request.headers);
  headers.set("accept-language", routing.defaultLocale);

  return handleI18nRouting(new NextRequest(request, { headers }));
}

export const config = {
  // Pages only: nothing of the API, Next.js or Vercel, and no file (icon.svg, sitemap.xml).
  matcher: "/((?!api/|_next|_vercel|.*\\..*).*)",
};
