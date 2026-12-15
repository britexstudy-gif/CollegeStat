import type { Metadata } from "next";
import { hubMetadata, SeoHubPage } from "@/components/seo/seo-hub";

export const metadata: Metadata = hubMetadata("ru");

export default function Page() {
  return <SeoHubPage locale="ru" />;
}
