/** Structured data for search engines. `data` is built from our own constants, never from user input. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so the JSON can never close the script tag early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
