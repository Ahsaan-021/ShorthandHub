export const APP_NAME = "ShorthandHub";
export const APP_DESCRIPTION =
  "Type English and see it in Pitman shorthand, with the rule behind every outline.";
export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.NODE_ENV === "production" ? "https://shorthandhub.vercel.app" : "http://localhost:3000")
).replace(/\/$/, "");

export const NAV_LINKS = [
  { href: "/dictionary", label: "Converter" },
  { href: "/courses/pitman", label: "Pitman course" },
  { href: "/practice", label: "Practice" },
  { href: "/blog", label: "Blog" },
  { href: "/pricing", label: "Pricing" },
] as const;

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;
export const COURSE_TYPES = ["pitman", "gregg", "teeline"] as const;

export const XP_PER_LESSON = 100;
export const XP_STREAK_BONUS = 50;
export const XP_QUIZ_PERFECT = 200;
export const STREAK_DAYS_FOR_BONUS = 7;