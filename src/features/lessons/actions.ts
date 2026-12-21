"use server";

import { db } from "@/lib/db";
import { PITMAN_LESSONS, type LessonText } from "./pitman-content";

// The corrected course text (pitman-content.ts) takes the place of what the database holds.
function corrected<T extends { slug: string; title: string; description: string }>(lesson: T): T {
  const text = PITMAN_LESSONS[lesson.slug];
  return text ? { ...lesson, title: text.title, description: text.description } : lesson;
}

export async function getLessons(courseType?: string, difficulty?: string) {
  const lessons = await db.lesson.findMany({
    where: {
      published: true,
      ...(courseType && { courseType: courseType.toUpperCase() as any }),
      ...(difficulty && { difficulty: difficulty.toUpperCase() as any }),
    },
    include: { category: true },
    orderBy: { order: "asc" },
  });
  return lessons.map(corrected);
}

export async function getLessonBySlug(slug: string) {
  const lesson = await db.lesson.findUnique({
    where: { slug },
    include: {
      category: true,
      exercises: { orderBy: { order: "asc" } },
      quizzes: { orderBy: { order: "asc" } },
    },
  });
  const text: LessonText | null | undefined = lesson && PITMAN_LESSONS[lesson.slug];
  if (!text) return lesson;
  return {
    ...corrected(lesson),
    theory: text.theory,
    rules: text.rules.join("\n"),
    content: text.content,
    exercises: text.exercises.map(([question, answer, hint], i) => ({ id: `${slug}-ex-${i}`, question, answer, hint })),
    quizzes: text.quizzes.map(([question, options, correct], i) => ({ id: `${slug}-qz-${i}`, question, options, correct })),
  };
}

export async function getPopularLessons(limit = 6) {
  const lessons = await db.lesson.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { category: true },
  });
  return lessons.map(corrected);
}
