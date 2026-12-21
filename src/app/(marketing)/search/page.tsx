import { redirect } from "next/navigation";

// The old search listed database entries that described the strokes wrongly; the converter replaces it.
export default function SearchPage() {
  redirect("/dictionary");
}
