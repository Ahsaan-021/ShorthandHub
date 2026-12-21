import { generateMetadata } from "@/lib/seo";
import { PitmanStudio } from "./PitmanStudio";

export const metadata = generateMetadata({
  title: "English to Pitman Shorthand Converter",
  description: "Type English and see Pitman New Era or Pitman 2000 shorthand outlines, with the rules used for each word.",
  path: "/dictionary",
});

export default function DictionaryPage() {
  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <PitmanStudio />
      </div>
    </div>
  );
}
