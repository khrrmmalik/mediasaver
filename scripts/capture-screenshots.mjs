import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = "/opt/cursor/artifacts";
const BASE = "http://localhost:3000";
const DIRECT =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const YOUTUBE = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

async function setTheme(page, mode) {
  await page.evaluate((m) => {
    localStorage.setItem("mediasaver_theme_v1", m);
    const dark =
      m === "dark" ||
      (m === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, mode);
}

async function shot(page, file, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(OUT, file), fullPage: true });
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await shot(page, "desktop-light.png", { width: 1280, height: 800 });
  await page.goto(BASE);
  await setTheme(page, "dark");
  await page.reload({ waitUntil: "networkidle" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: path.join(OUT, "desktop-dark.png"), fullPage: true });

  await page.goto(BASE);
  await setTheme(page, "light");
  await page.reload({ waitUntil: "networkidle" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(OUT, "mobile-light.png"), fullPage: true });

  await setTheme(page, "dark");
  await page.reload({ waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(OUT, "mobile-dark.png"), fullPage: true });

  await page.goto(BASE);
  await setTheme(page, "light");
  await page.reload({ waitUntil: "networkidle" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.fill("#media-url", DIRECT);
  await page.getByRole("button", { name: "Process URL" }).click();
  await page.getByText("BigBuckBunny.mp4", { timeout: 60000 }).waitFor();
  await page.screenshot({ path: path.join(OUT, "mobile-direct-video.png"), fullPage: true });

  await page.goto(BASE);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.fill("#media-url", YOUTUBE);
  await page.getByRole("button", { name: "Process URL" }).click();
  await page
    .getByText("YouTube is not integrated in MediaSaver v1", { timeout: 15000 })
    .waitFor();
  await page.screenshot({
    path: path.join(OUT, "mobile-unsupported-youtube.png"),
    fullPage: true,
  });

  await browser.close();
  console.log("Screenshots saved to", OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});