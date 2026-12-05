// Where the site lives: the production host that Vercel sets during its builds, or the local
// server everywhere else (development, CI).
export function siteOrigin(
  productionHost: string | undefined = process.env.VERCEL_PROJECT_PRODUCTION_URL,
): string {
  return productionHost ? `https://${productionHost}` : "http://localhost:3000";
}
