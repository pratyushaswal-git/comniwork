#!/usr/bin/env node
// Render the /pitch-deck route to a static A4 PDF.
// Run while `npm run dev` is up:  npm run pitch:pdf
//
// Output: public/downloads/comniwork-pitch.pdf

import { mkdir, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const outDir = resolve(repoRoot, "public", "downloads");
const outFile = resolve(outDir, "comniwork-pitch.pdf");

const url =
  process.env.PITCH_URL ?? "http://localhost:3000/pitch-deck";

async function loadPuppeteer() {
  // Prefer full `puppeteer` (bundles Chromium); fall back to `puppeteer-core`
  // with a system Chrome via PUPPETEER_EXECUTABLE_PATH.
  try {
    const mod = await import("puppeteer");
    return { puppeteer: mod.default, launchOpts: {} };
  } catch {
    const mod = await import("puppeteer-core");
    const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    if (!executablePath) {
      throw new Error(
        "puppeteer is not installed and PUPPETEER_EXECUTABLE_PATH is not set. " +
          "Either `npm i -D puppeteer` or set PUPPETEER_EXECUTABLE_PATH to a local Chrome/Chromium binary.",
      );
    }
    return { puppeteer: mod.default, launchOpts: { executablePath } };
  }
}

async function ensureDevServer(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    if (!res.ok && res.status !== 405) {
      throw new Error(`status ${res.status}`);
    }
  } catch (err) {
    throw new Error(
      `Dev server not reachable at ${url}. Start it first with \`npm run dev\`.\n` +
        `(underlying: ${err instanceof Error ? err.message : String(err)})`,
    );
  }
}

async function main() {
  console.log(`→ Pitch deck source: ${url}`);
  await ensureDevServer(url);

  const { puppeteer, launchOpts } = await loadPuppeteer();
  await mkdir(outDir, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--font-render-hinting=none",
      "--disable-dev-shm-usage",
      "--no-sandbox",
    ],
    ...launchOpts,
  });

  try {
    const page = await browser.newPage();
    // A4 @ ~150dpi for sharp screenshots
    await page.setViewport({
      width: 1240,
      height: 1754,
      deviceScaleFactor: 2,
    });

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        console.warn(`[browser] ${msg.text()}`);
      }
    });

    await page.goto(url, { waitUntil: "networkidle0", timeout: 90_000 });
    await page.emulateMediaType("print");

    // Wait for fonts + all images
    await page.evaluate(async () => {
      // @ts-ignore document.fonts
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const imgs = Array.from(document.images);
      await Promise.all(
        imgs.map((img) =>
          img.complete && img.naturalWidth > 0
            ? null
            : new Promise((res) => {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
              }),
        ),
      );
    });

    await page.pdf({
      path: outFile,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
  } finally {
    await browser.close();
  }

  const s = await stat(outFile);
  const kb = (s.size / 1024).toFixed(0);
  console.log(`✓ Wrote ${outFile} (${kb} KB)`);
}

main().catch((err) => {
  console.error("✗ pitch:pdf failed");
  console.error(err);
  process.exit(1);
});
