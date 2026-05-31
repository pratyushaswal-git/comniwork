// Re-capture just the screenshots that were flaky on the first pass.
// Reuses the same helpers as scripts/capture-screenshots.mjs but only hits
// the three shots that need different selectors / longer waits.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, "public", "screenshots");

const CHROME =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const DEMO_EMAIL = "demo@comniwork.app";
const DEMO_PASSWORD = "comniwork-demo";

const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 2 };
const MOBILE = {
  width: 390,
  height: 844,
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle2" });
  await page.waitForSelector('input[type="email"]');
  await page.type('input[type="email"]', DEMO_EMAIL);
  await page.type('input[type="password"]', DEMO_PASSWORD);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2" }),
    page.click('button[type="submit"]'),
  ]);
}

async function findFirstWorkspaceSlug(page) {
  await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle2" });
  return await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]'));
    for (const a of links) {
      const m = a.getAttribute("href")?.match(/^\/([^/]+)\/boards$/);
      if (m) return m[1];
    }
    return null;
  });
}

async function findFirstBoardId(page, slug) {
  await page.goto(`${BASE}/${slug}/boards`, { waitUntil: "networkidle2" });
  return await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]'));
    for (const a of links) {
      const m = a.getAttribute("href")?.match(/\/boards\/([^/?#]+)$/);
      if (m) return m[1];
    }
    return null;
  });
}

async function shoot(page, fileName) {
  const out = path.join(OUT, fileName);
  await page.screenshot({ path: out, type: "png", fullPage: false });
  console.log("  ✓", fileName);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
    defaultViewport: DESKTOP,
  });
  const page = await browser.newPage();
  await page.setViewport(DESKTOP);

  try {
    console.log("• Logging in…");
    await login(page);
    const slug = await findFirstWorkspaceSlug(page);
    const boardId = await findFirstBoardId(page, slug);
    console.log(`  workspace=${slug} board=${boardId}`);

    // ─── card-modal ───
    await page.setViewport(DESKTOP);
    await page.goto(`${BASE}/${slug}/boards/${boardId}`, {
      waitUntil: "networkidle2",
    });
    await page.waitForSelector("[data-card-id]", { timeout: 8000 });
    await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll("[data-card-id]"));
      const preferred = cards.find((el) =>
        (el.textContent || "").toLowerCase().includes("design homepage"),
      );
      (preferred || cards[0])?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });
    // Wait for the modal to render real content rather than the skeleton.
    await page
      .waitForFunction(
        () => {
          const modals = document.querySelectorAll(
            '[role="dialog"], .anim-modal',
          );
          for (const m of modals) {
            const t = (m.textContent || "").trim();
            if (t.length > 120) return true;
          }
          return false;
        },
        { timeout: 10000 },
      )
      .catch(() => console.log("    (modal wait timed out, capturing anyway)"));
    await new Promise((r) => setTimeout(r, 800));
    await shoot(page, "card-modal.png");

    // ─── notifications ───
    await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle2" });
    await page.waitForSelector('button[aria-label="Notifications"]', {
      timeout: 5000,
    });
    await page.click('button[aria-label="Notifications"]');
    // Wait for the dropdown's "Loading…" placeholder to disappear (or 4s).
    await page
      .waitForFunction(
        () => {
          const dropdowns = Array.from(document.querySelectorAll("div"));
          for (const d of dropdowns) {
            const t = (d.textContent || "").trim();
            if (
              t.startsWith("Notifications") &&
              !t.includes("Loading") &&
              d.offsetHeight > 100
            ) {
              return true;
            }
          }
          return false;
        },
        { timeout: 4000 },
      )
      .catch(() => {});
    await new Promise((r) => setTimeout(r, 500));
    await shoot(page, "notifications.png");

    // ─── mobile-nav (profile sheet) ───
    await page.setViewport(MOBILE);
    await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 400));
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("nav button"));
      const profile = btns.find((b) =>
        (b.textContent || "").trim().toLowerCase().startsWith("profile"),
      );
      profile?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });
    await new Promise((r) => setTimeout(r, 600));
    await shoot(page, "mobile-nav.png");

    console.log("\n✓ Recapture done.");
  } catch (e) {
    console.error("\nFAILED:", e?.message || e);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
