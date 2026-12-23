import { APP_URL } from "@/lib/constants";

async function safeDbQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query();
  } catch {
    return fallback;
  }
}

export default async function sitemap() {
  const { db } = await import("@/lib/db");

  const [lessons, blogs] = await Promise.all([
    safeDbQuery(() => db.lesson.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }), []),
    safeDbQuery(() => db.blog.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }), []),
  ]);

  // Only pages that are public and have real content. lastModified is left out where it is not known.
  const staticPages = [
    { url: APP_URL, changeFrequency: "weekly" as const, priority: 1 },
    { url: `${APP_URL}/dictionary`, changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${APP_URL}/courses/pitman`, changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${APP_URL}/about`, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${APP_URL}/pricing`, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${APP_URL}/blog`, changeFrequency: "weekly" as const, priority: 0.5 },
  ];

  const lessonPages = lessons.map((l) => ({
    url: `${APP_URL}/courses/pitman/${l.slug}`,
    lastModified: l.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogPages = blogs.map((b) => ({
    url: `${APP_URL}/blog/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...lessonPages, ...blogPages];
}