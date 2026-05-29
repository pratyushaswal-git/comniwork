import type { MetadataRoute } from "next";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// App is behind auth — keep crawlers out of the dashboard, allow the
// marketing/auth entry points.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login", "/register"],
      disallow: ["/dashboard", "/api/"],
    },
    host: appUrl,
  };
}
