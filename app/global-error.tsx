"use client";

import { useEffect } from "react";

// Catches errors thrown in the root layout itself. It replaces the entire
// document, so it must render its own <html>/<body> and cannot rely on the
// app's CSS — styles are inline.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F8FAFC",
          color: "#0F172A",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center",
          padding: "0 24px",
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>
          Comniwork ran into a problem
        </h1>
        <p style={{ marginTop: 8, fontSize: 14, color: "#64748B" }}>
          Please reload the page. If the problem persists, try again later.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: 24,
            border: "none",
            borderRadius: 8,
            background: "#4F46E5",
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            padding: "10px 16px",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
      </body>
    </html>
  );
}
