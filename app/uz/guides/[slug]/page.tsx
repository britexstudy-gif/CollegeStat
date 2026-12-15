import type { Metadata } from "next";
import { searchGuideMetadata, SearchGuidePage } from "@/components/seo/seo-hub";
import { SEARCH_GUIDES } from "@/lib/seo/search-guides";

export const generateStaticParams = () => SEARCH_GUIDES.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return searchGuideMetadata("uz", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <SearchGuidePage locale="uz" slug={(await params).slug} />;
}
