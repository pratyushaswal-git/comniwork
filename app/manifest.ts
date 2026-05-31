import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Comniwork",
    short_name: "Comniwork",
    description:
      "Work management for teams: Kanban boards, recurring tasks, notes, and calendar.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#4F46E5",
    icons: [
      // Splash (unmasked `any`, ~512): the full brand lockup — glyph +
      // "Comniwork" wordmark — so the Android launch splash is branded.
      {
        src: "/icon-lockup.svg",
        type: "image/svg+xml",
        sizes: "512x512",
        purpose: "any",
      },
      // Raster fallback for the splash / install prompt if SVG isn't picked.
      { src: "/icon-512.png", type: "image/png", sizes: "512x512", purpose: "any" },
      { src: "/icon-192.png", type: "image/png", sizes: "192x192", purpose: "any" },
      // Home-screen / adaptive (maskable): glyph only — a wordmark would be
      // clipped by the circular mask.
      { src: "/icon-192.png", type: "image/png", sizes: "192x192", purpose: "maskable" },
      { src: "/icon-512.png", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
