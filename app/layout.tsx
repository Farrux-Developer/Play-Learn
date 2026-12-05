import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

// globals.css maps these variables to the `font-sans` and `font-heading` utilities.
// The app is in Russian, so Inter preloads its Cyrillic glyphs too.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  title: "Play-Learn",
  description: "Игровой путь в IT: от первой веб-страницы до уровня профессионала.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `dark` turns on the `dark:` utilities that shadcn/ui components ship with.
    <html lang="ru" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
