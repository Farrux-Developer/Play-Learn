import { createNavigation } from "next-intl/navigation";
import { routing } from "@/i18n/routing";

// Links and addresses that know the page's language: `<Link href="/tracks">` leads to /uz/tracks
// on an Uzbek page. Addresses in the code never carry a language themselves.
export const { Link, getPathname, usePathname, useRouter } = createNavigation(routing);
