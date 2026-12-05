import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const BASE = "http://127.0.0.1:4173";
const APP = `${BASE}/mediasaver/`;
const DIRECT =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
};

function createStaticServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", BASE);
      let rel = decodeURIComponent(url.pathname);
      if (rel.startsWith("/mediasaver")) {
        rel = rel.slice("/mediasaver".length) || "/";
      }
      if (rel.endsWith("/")) rel += "index.html";
      const filePath = path.join(ROOT, rel);
      const data = await readFile(filePath);
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
}

async function main() {
  const server = createStaticServer();
  await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const failed = [];

  page.on("response", (response) => {
    const u = response.url();
    if (u.startsWith(BASE) && response.status() >= 400) {
      failed.push(`${response.status()} ${u}`);
    }
  });

  await page.goto(APP, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Save allowed media, honestly/i }).waitFor();

  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  if (manifestHref) {
    const manifestRes = await page.request.get(new URL(manifestHref, APP).href);
    if (!manifestRes.ok()) failed.push(`manifest ${manifestRes.status()}`);
  }

  await page.fill("#media-url", DIRECT);
  await page.getByRole("button", { name: "Process URL" }).click();
  await page.getByText("BigBuckBunny.mp4", { timeout: 60000 }).waitFor();

  await browser.close();
  server.close();

  if (failed.length) {
    console.error("Failed asset requests:\n", failed.join("\n"));
    process.exit(1);
  }
  console.log("OK: page, assets, manifest, and Big Buck Bunny processing verified under /mediasaver/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});