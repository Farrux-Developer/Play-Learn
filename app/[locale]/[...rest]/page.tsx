import { notFound } from "next/navigation";

// Every address under a language that no other route answers. Without this page Next.js would
// answer such an address itself, with a page of its own in English; from here it gets the site's
// 404 page (app/[locale]/not-found.tsx), in the address's language and under the site's header.
export default function UnknownPage() {
  notFound();
}
