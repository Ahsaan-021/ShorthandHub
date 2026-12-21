import { generateMetadata } from "@/lib/seo";
import { APP_NAME } from "@/lib/constants";

export const metadata = generateMetadata({
  title: "About",
  description: `What ${APP_NAME} does and how its Pitman outlines are made.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">About {APP_NAME}</h1>
      <p>
        {APP_NAME} helps you learn Pitman shorthand. Type English and the converter draws the outline for each word and
        lists the rules it used.
      </p>
      <p>
        The outlines are built from the sound of each word and the rules of Pitman New Era or Pitman 2000. It is a
        practice tool still in development, so check outlines against your textbook before learning them.
      </p>
      <p>Gregg and Teeline courses are planned and not yet available.</p>
    </div>
  );
}
