import type { Metadata } from "next";
import { hubMetadata, SeoHubPage } from "@/components/seo/seo-hub";

export const metadata: Metadata = hubMetadata("uz");

export default function Page() {
  return <SeoHubPage locale="uz" />;
}
