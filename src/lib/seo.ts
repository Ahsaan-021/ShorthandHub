import { APP_NAME, APP_DESCRIPTION, APP_URL } from "./constants";
import type { Metadata } from "next";

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
  noindex?: boolean;
}

export function generateMetadata({
  title,
  description,
  path = "",
  image,
  type = "website",
  publishedTime,
  tags,
  noindex = false,
}: SEOProps = {}): Metadata {
  const seoTitle = title
    ? `${title} | ${APP_NAME}`
    : `${APP_NAME} — ${APP_DESCRIPTION}`;
  const seoDescription = description ?? APP_DESCRIPTION;
  const url = `${APP_URL}${path}`;

  return {
    title: seoTitle,
    description: seoDescription,
    metadataBase: new URL(APP_URL),
    alternates: { canonical: url },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      siteName: APP_NAME,
      type: type === "article" ? "article" : "website",
      // Without an explicit image Next.js uses src/app/opengraph-image.tsx.
      ...(image && { images: [{ url: image, width: 1200, height: 630, alt: seoTitle }] }),
      ...(publishedTime && {
        article: { publishedTime, tags },
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      ...(image && { images: [image] }),
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}