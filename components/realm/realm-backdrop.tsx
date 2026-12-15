import { RealmBackground } from "@/components/realm/realm-background";
import { realms } from "@/lib/realms";

// The backdrop of every page, mounted once by the root layout: the quiet map of the four worlds,
// and each world's own picture. app/globals.css shows one of them: the world the page belongs to
// (`data-realm` on its <main>, or on <html>), else the map. The others are `display: none`, and a
// lazy image that is not displayed is not fetched, so a page downloads only its own.
//
// It carries `view-transition-name: realm-backdrop`, so that going from one world to another pans
// the old picture out and the new one in, like a journey (app/globals.css).
export function RealmBackdrop() {
  return (
    <div className="realm-backdrop">
      <RealmBackground />
      {realms.map((realm) => (
        <RealmBackground key={realm} realm={realm} />
      ))}
    </div>
  );
}
