import { generateMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { APP_NAME, APP_URL } from "@/lib/constants";
import { getLessons } from "@/features/lessons/actions";
import { PitmanCourseContent } from "./PitmanCourseContent";
export const dynamic = "force-dynamic";

export const metadata = generateMetadata({
  title: "Pitman Shorthand Course",
  description: "Master Pitman shorthand with interactive lessons, stroke animations, and real practice exercises.",
  path: "/courses/pitman",
});

export default async function PitmanCoursePage() {
  const lessons = await getLessons("PITMAN");

  const whatYouLearn = [
    "Basic consonant strokes and their variations",
    "Vowel placement and attachment rules",
    "Hook strokes and circles",
    "Halving and doubling principles",
    "Prefixes and suffixes",
    "Speed building techniques",
    "Advanced phrasing and special contractions",
    "Real-world dictation practice",
  ];

  return (
    <div className="px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: "Pitman Shorthand Course",
          description: "Learn Pitman shorthand lesson by lesson, with the rule and exercises for each outline.",
          url: `${APP_URL}/courses/pitman`,
          inLanguage: "en",
          provider: { "@type": "Organization", name: APP_NAME, url: APP_URL },
          isAccessibleForFree: true,
          hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "Self-paced" },
          hasPart: lessons.map((l) => ({ "@type": "LearningResource", name: l.title, url: `${APP_URL}/courses/pitman/${l.slug}` })),
        }}
      />
      <div className="mx-auto max-w-6xl">
        <PitmanCourseContent lessons={lessons} whatYouLearn={whatYouLearn} />
      </div>
    </div>
  );
}
