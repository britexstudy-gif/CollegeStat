import type { Metadata } from "next";
import { localizedArticleMetadata, LocalizedArticlePage } from "@/components/seo/seo-hub";
import { localizedGuideList } from "@/lib/seo/localized-articles";

export const generateStaticParams = () =>
  localizedGuideList("ru").map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return localizedArticleMetadata("ru", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <LocalizedArticlePage locale="ru" slug={(await params).slug} />;
}
