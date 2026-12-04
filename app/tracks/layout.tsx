import { SiteHeader } from "@/components/site-header";

export default function TracksLayout({ children }: LayoutProps<"/tracks">) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
