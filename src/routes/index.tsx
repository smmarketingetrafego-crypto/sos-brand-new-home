import { createFileRoute, redirect } from "@tanstack/react-router";

// The SOS landing page is a static site served from public/index.html.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOS Proteção Veicular | Mais que uma proteção, um cuidado!" },
      { name: "description", content: "Conheça a proteção veicular SOS, com oficina própria e assistência 24h em todo o Brasil." },
      { property: "og:title", content: "SOS Proteção Veicular | Mais que uma proteção, um cuidado!" },
      { property: "og:description", content: "Conheça a proteção veicular SOS, com oficina própria e assistência 24h em todo o Brasil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ href: "/index.html" });
  },
});
