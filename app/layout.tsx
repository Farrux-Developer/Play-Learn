import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Play-Learn",
  description: "Игровой путь в IT: от первой веб-страницы до уровня профессионала.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `dark` turns on the `dark:` utilities that shadcn/ui components ship with.
    <html lang="ru" className={`${fontVariables} dark`}>
      <body className="antialiased">
        <Providers>
          {/* One header for every page, the 404 and error pages included. */}
          <SiteHeader />
          {children}
        </Providers>
      </body>
    </html>
  );
}
