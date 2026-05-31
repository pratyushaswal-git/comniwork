// One-off capture script for marketing screenshots.
//
// Drives the live dev server at http://localhost:3000 via puppeteer-core +
// the system Chrome. Signs in with the demo workspace credentials, then
// walks the product capturing each screen at the right viewport and theme.
//
// Usage:
//   1. npm run dev (in another terminal — must be on :3000 with demo seeded)
//   2. node scripts/capture-screenshots.mjs
//
// Output: public/screenshots/*.png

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

async function setTheme(page, theme) {
  // The app uses next-themes with the "comniwork-theme" key — set the
  // localStorage entry that next-themes consults so the page renders the
  // requested mode on first paint after reload.
  await page.evaluate((t) => {
    localStorage.setItem("theme", t);
  }, theme);
  await page.reload({ waitUntil: "networkidle2" });
  // Force-add/remove `.dark` on <html> in case next-themes hasn't applied
  // yet — covers the moment before the client provider mounts.
  await page.evaluate((t) => {
    const root = document.documentElement;
    if (t === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, theme);
  // Small settle delay for animations.
  await new Promise((r) => setTimeout(r, 300));
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle2" });
  // Click the "Try the demo workspace" button if visible, else fall back
  // to filling the form. The button just calls the same server action with
  // the demo creds — either path lands us at /dashboard.
  await page.waitForSelector('input[type="email"]');
  await page.type('input[type="email"]', DEMO_EMAIL);
  await page.type('input[type="password"]', DEMO_PASSWORD);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2" }),
    page.click('button[type="submit"]'),
  ]);
}

async function gotoAndShoot(page, urlPath, fileName, opts = {}) {
  const target = `${BASE}${urlPath}`;
  await page.goto(target, { waitUntil: "networkidle2" });
  if (opts.beforeShoot) await opts.beforeShoot(page);
  await new Promise((r) => setTimeout(r, opts.settle ?? 600));
  const out = path.join(OUT, fileName);
  await page.screenshot({
    path: out,
    type: "png",
    fullPage: false,
  });
  console.log("  ✓", fileName);
}

async function findFirstWorkspaceSlug(page) {
  // The dashboard sidebar links to /[workspace]/... — read the first one
  // off the page after a successful login.
  await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle2" });
  const slug = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]'));
    for (const a of links) {
      const m = a.getAttribute("href")?.match(/^\/([^/]+)\/boards$/);
      if (m) return m[1];
    }
    // Fallback: any link that looks like a workspace route.
    for (const a of links) {
      const m = a.getAttribute("href")?.match(/^\/([^/]+)\/(?:boards|notes|calendar|recurring|settings)/);
      if (m) return m[1];
    }
    return null;
  });
  if (!slug) throw new Error("Could not detect a workspace slug from the dashboard.");
  return slug;
}

async function findFirstBoardId(page, slug) {
  await page.goto(`${BASE}/${slug}/boards`, { waitUntil: "networkidle2" });
  const id = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]'));
    for (const a of links) {
      const m = a.getAttribute("href")?.match(/\/boards\/([^/?#]+)$/);
      if (m) return m[1];
    }
    return null;
  });
  if (!id) throw new Error("Could not detect a board id.");
  return id;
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
    console.log("• Logging in as demo…");
    await login(page);

    const slug = await findFirstWorkspaceSlug(page);
    const boardId = await findFirstBoardId(page, slug);
    console.log(`  workspace=${slug} boardId=${boardId}`);

    // ───────── Desktop, light ─────────
    await setTheme(page, "light");
    console.log("• Desktop / light");
    await page.setViewport(DESKTOP);

    await gotoAndShoot(page, "/dashboard", "dashboard-light.png");
    await gotoAndShoot(page, `/${slug}/boards/${boardId}`, "board.png");
    await gotoAndShoot(page, `/${slug}/boards/${boardId}`, "card-modal.png", {
      beforeShoot: async (p) => {
        // Click a card that has enough content to make the modal interesting
        // (priority badge, checklist, etc.). Prefer the "Design homepage
        // mockup" card if present — it has a checklist + assignees + label.
        await p.evaluate(() => {
          const candidates = Array.from(
            document.querySelectorAll("[data-card-id]"),
          );
          const preferred = candidates.find((el) =>
            (el.textContent || "").toLowerCase().includes("design homepage"),
          );
          (preferred || candidates[0])?.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true }),
          );
        });
        // The modal fetches the card detail; wait for the skeleton to clear
        // by polling for any element inside the modal that contains the
        // expected card title.
        await p
          .waitForFunction(
            () => {
              const dialog = document.querySelector(
                '[role="dialog"], [data-card-modal], .anim-modal',
              );
              if (!dialog) return false;
              const txt = (dialog.textContent || "").trim();
              // Skeletons render as empty boxes — wait for real text.
              return txt.length > 80;
            },
            { timeout: 8000 },
          )
          .catch(() => {});
        await new Promise((r) => setTimeout(r, 600));
      },
    });
    await gotoAndShoot(page, `/${slug}/notes`, "notes.png", {
      beforeShoot: async (p) => {
        // Open the first note if any exist.
        const handle = await p.$('aside a, [data-note-id], button[aria-label^="Open note"]');
        if (handle) {
          await handle.click();
          await new Promise((r) => setTimeout(r, 500));
        }
      },
    });
    await gotoAndShoot(page, `/${slug}/calendar`, "calendar.png");
    await gotoAndShoot(page, `/${slug}/recurring`, "recurring.png");
    await gotoAndShoot(page, "/dashboard", "notifications.png", {
      beforeShoot: async (p) => {
        // The bell sits in the desktop top bar with aria-label "Notifications".
        const handle = await p.$('button[aria-label="Notifications"]');
        if (handle) {
          await handle.click();
          await new Promise((r) => setTimeout(r, 500));
        }
      },
    });

    // ───────── Desktop, dark ─────────
    await setTheme(page, "dark");
    console.log("• Desktop / dark");
    await page.setViewport(DESKTOP);
    await gotoAndShoot(page, "/dashboard", "dashboard-dark.png");
    await gotoAndShoot(page, `/${slug}/boards/${boardId}`, "board-dark.png");

    // ───────── Mobile, light ─────────
    await setTheme(page, "light");
    console.log("• Mobile / light");
    await page.setViewport(MOBILE);
    await gotoAndShoot(page, "/dashboard", "mobile-dashboard.png");
    await gotoAndShoot(page, `/${slug}/boards/${boardId}`, "mobile-board.png");
    await gotoAndShoot(page, `/${slug}/notes`, "mobile-notes.png");
    await gotoAndShoot(page, "/dashboard", "mobile-nav.png", {
      beforeShoot: async (p) => {
        // The "Profile" tab is the 5th button in the mobile bottom nav and
        // has no aria-label — find it by visible label text.
        await p.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("nav button"));
          const profile = btns.find((b) =>
            (b.textContent || "").trim().toLowerCase().startsWith("profile"),
          );
          profile?.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true }),
          );
        });
        await new Promise((r) => setTimeout(r, 500));
      },
    });

    console.log("\n✓ All screenshots written to", OUT);
  } catch (e) {
    console.error("\nFAILED:", e?.message || e);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
