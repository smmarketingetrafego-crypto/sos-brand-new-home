import { createFileRoute, redirect } from "@tanstack/react-router";

// The SOS landing page is a static site served from public/index.html.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/index.html" });
  },
});
