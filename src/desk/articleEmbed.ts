import { siteUrl } from "./siteUrl";

/** Same-origin frame URL — Vite middleware fetches the publisher HTML server-side. */
export function deskArticleFrameUrl(publisherHref: string): string {
  const params = new URLSearchParams({ url: publisherHref, format: "reader" });
  return siteUrl(`desk/article-frame?${params.toString()}`);
}

export function publisherBlocksIframe(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "ddnews.gov.in" || h.endsWith(".ddnews.gov.in") || h === "newsonair.gov.in" || h.endsWith(".newsonair.gov.in");
}

export function openArticleReaderWindow(href: string, _title: string): Window | null {
  const features = "noopener,noreferrer,width=1080,height=820,left=80,top=48,scrollbars=yes";
  return window.open(href, `desk-article-${Date.now()}`, features);
}

export type ArticleEmbedMode = "proxy" | "direct";

export function embedModesForHref(href: string): ArticleEmbedMode[] {
  try {
    const host = new URL(href).hostname;
    const modes: ArticleEmbedMode[] = ["proxy"];
    if (!publisherBlocksIframe(host)) modes.push("direct");
    return modes;
  } catch {
    return ["proxy", "direct"];
  }
}