import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ShorthandHub: English to Pitman shorthand",
    short_name: "ShorthandHub",
    description: "Type English and see it in Pitman shorthand, with the rule behind every outline.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9fd",
    theme_color: "#1e3a6e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
