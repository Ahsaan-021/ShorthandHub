import { generateMetadata as genMeta } from "@/lib/seo";
import { getLessonBySlug } from "@/features/lessons/actions";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { APP_NAME, APP_URL } from "@/lib/constants";
import { LessonDetailContent } from "./LessonDetailContent";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const lesson = await getLessonBySlug(slug);
  if (!lesson) return {};
  return genMeta({
    title: lesson.title,
    description: lesson.description,
    path: `/courses/pitman/${slug}`,
  });
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const lesson = await getLessonBySlug(slug);
  if (!lesson) notFound();

  return (
    <div className="px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "LearningResource",
              name: lesson.title,
              description: lesson.description,
              url: `${APP_URL}/courses/pitman/${slug}`,
              inLanguage: "en",
              learningResourceType: "Lesson",
              isPartOf: { "@type": "Course", name: "Pitman Shorthand Course", url: `${APP_URL}/courses/pitman`, provider: { "@type": "Organization", name: APP_NAME, url: APP_URL } },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
                { "@type": "ListItem", position: 2, name: "Pitman course", item: `${APP_URL}/courses/pitman` },
                { "@type": "ListItem", position: 3, name: lesson.title, item: `${APP_URL}/courses/pitman/${slug}` },
              ],
            },
          ],
        }}
      />
      <div className="mx-auto max-w-4xl">
        <LessonDetailContent lesson={lesson as any} />
      </div>
    </div>
  );
}