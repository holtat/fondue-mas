import { chromium, webkit } from "playwright";
import { start, server } from "./server.mjs";
import fs from "node:fs/promises";
const url = await start();
await fs.mkdir("qa", { recursive: true });
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      isMobile: engine === webkit,
      hasTouch: true,
    });
    page.on("pageerror", (e) => console.error(e));
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text());
    });
    await page.goto(url);
    await page.waitForSelector("#list a", { timeout: 4000 });
    async function shot(name, width, height) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: "qa/" + name + ".jpg", quality: 90 });
    }
    if (engine === chromium) {
      await shot("wide", 1440, 1000);
      await shot("tablet", 800, 770);
    } else {
      await shot("phone", 390, 844);
      await page.click("#start");
      await shot("song", 390, 844);
      await shot("small", 320, 568);
      await shot("sideways", 740, 350);
    }
  } finally {
    await browser.close();
  }
}
server.close();
