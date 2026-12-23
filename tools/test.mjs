import { connectionTo } from "./connection.mjs";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { start, server } from "./server.mjs";
import { songs } from "../songs.js";
import sharp from "sharp";
import jsQR from "jsqr";
const live = process.argv[2];
const errors = [];
const limit = live ? 30000 : 6000;
assert.equal(new Set(songs.map((s) => s.id)).size, songs.length);
assert(
  songs.every(
    (s) =>
      /^[a-z0-9-]+$/.test(s.id) && (s.sections || s.verses).length && s.title,
  ),
);
async function test(engine) {
  const url = live || (await start());
  const gate = live ? await connectionTo(url) : null;
  const browser = await engine.launch(
    gate ? { proxy: { server: gate.server } } : {},
  );
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    let page = await context.newPage();
    page.setDefaultTimeout(limit);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (!r.ok() && r.status() !== 304)
        errors.push(r.status() + " " + r.url());
    });
    const $ = (sel) => page.locator(sel);
    const fits = async () =>
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "Horizontal overflow",
      );
    await page.goto(url, { waitUntil: "load" });
    await $("#start[href]").waitFor();
    // Messages can tile multiple Open Graph images within a single preview.
    const card = $('meta[property="og:image"]');
    assert.equal(await card.count(), 1);
    assert.equal(
      await card.getAttribute("content"),
      await $('meta[name="twitter:image"]').getAttribute("content"),
    );

    await page.evaluate(() => document.fonts.ready);
    assert.equal(await $(".ticket").count(), songs.length);
    assert.equal(await $(".light").count(), 0);
    await fits();
    await $("#show-qr").click();
    const img = await $("#code svg").screenshot();
    const { data, info } = await sharp(img)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      url,
      "QR link",
    );
    await $(".dismiss").click();
    await $("#snow").click();
    assert.equal(await $("#flakes i").count(), 0);
    await $("#query").fill("zzxxnever");
    await $("#clear").click();
    const last = songs.at(-1);
    for (const term of [
      last.title,
      ...(last.artist ? [last.artist] : []),
      last.id === "jingle-bells" ? "Jingle Bells" : last.title,
      (last.sections?.[0].text || last.verses[0]).split("\n")[0],
    ]) {
      await $("#query").fill(term);
      await $(".ticket:visible").first().waitFor();
      assert(
        (await $(".ticket:visible").allTextContents()).some((text) =>
          text.includes(last.title),
        ),
      );
    }
    await $("#query").fill("");
    console.log(engine.name(), "home, title and lyric search, QR verified");
    const manifest = await page.evaluate(async () =>
      (await fetch("./manifest.webmanifest")).json(),
    );
    assert.equal(manifest.start_url, "./");
    assert.equal(manifest.display, "standalone");
    assert(manifest.icons.some((icon) => icon.sizes === "512x512"));
    // Capture the payload without opening an OS share sheet or changing the system clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data) => (window.shared = data.url),
      });
    });
    await $(".tools .share").click();
    assert.equal(await page.evaluate(() => window.shared), url);
    await $("#start").click();
    await $("#reader .share").click();
    assert.equal(
      await page.evaluate(() => window.shared),
      url + "#song/" + songs[0].id,
    );
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", { value: undefined });
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (text) => (window.copied = text) },
      });
    });
    await $("#reader .share").click();
    assert.equal(
      await page.evaluate(() => window.copied),
      url + "#song/" + songs[0].id,
    );
    await $("#reader .theme").click();
    const initial = await $("#lyrics").evaluate((el) =>
      parseFloat(el.style.fontSize),
    );
    await $("#larger").click();
    await page.evaluate(() => scrollTo(0, 410));
    await $(".return").click();
    await $("#resume").click();
    assert(
      Math.abs((await page.evaluate(() => scrollY)) - 410) < 3,
      "Resume position",
    );
    await page.reload();
    await $("#reader .line").first().waitFor();
    assert.equal(await $(".light").count(), 1);
    assert.equal(
      await $("#lyrics").evaluate((el) => parseFloat(el.style.fontSize)),
      initial + 2,
    );
    await $("#smaller").click();
    await $("#reader .theme").click();
    if (songs.length > 1) {
      await $("#next").click();
      assert.equal(await $("#reader h1").textContent(), songs[1].title);
      await $("#prev").click();
      assert.equal(await $("#reader h1").textContent(), songs[0].title);
      await page.goBack();
      assert.equal(await $("#reader h1").textContent(), songs[1].title);
      await page.goForward();
      assert.equal(await $("#reader h1").textContent(), songs[0].title);
      if (engine === chromium) {
        const client = await context.newCDPSession(page);
        for (const [from, to, title] of [
          [300, 80, songs[1].title],
          [80, 300, songs[0].title],
        ]) {
          await client.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ x: from, y: 315 }],
          });
          await client.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x: to, y: 315 }],
          });
          await client.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
          await page.waitForFunction(
            (t) => document.querySelector("#reader h1").textContent === t,
            title,
          );
        }
      }
    }
    console.log(engine.name(), "resume, navigation and preferences verified");
    await page.waitForFunction(
      async () => !!(await navigator.serviceWorker.getRegistration())?.active,
    );
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const cached = await page.evaluate(async () => {
      const list = await caches.keys();
      return (
        await (
          await caches.open(list.find((x) => x.startsWith("fondue-mas:")))
        ).keys()
      ).length;
    });
    assert(cached >= 20);
    if (engine === chromium) await context.setOffline(true);
    if (gate) gate.disconnect();
    else {
      server.close();
      server.closeAllConnections();
    }
    const probe = await context.newPage();
    await probe.goto(url);
    // Check that an uncached request fails before testing cached pages.
    assert.equal(
      await probe.evaluate(async () => {
        try {
          await fetch("./README.md", { cache: "no-store" });
          return true;
        } catch {
          return false;
        }
      }),
      false,
      "The browser still has network access",
    );
    await probe.close();
    await page.reload();
    await $("#reader .line").first().waitFor();
    const fresh = await context.newPage();
    fresh.on("pageerror", (e) => errors.push(e.message));
    fresh.setDefaultTimeout(limit);
    await fresh.goto(url + "#song/" + songs[0].id);
    await page.close();
    page = fresh;
    await $("#reader .line").first().waitFor();
    await page.reload();
    await $("#reader .line").first().waitFor();
    for (const [i, song] of songs.entries()) {
      assert.equal(page.url(), url + "#song/" + song.id);
      assert.equal(await $("#reader h1").textContent(), song.title);
      if (song.sections) {
        assert.deepEqual(
          await $("#lyrics h2").allTextContents(),
          song.sections.map((s) => s.label),
        );
        assert.deepEqual(
          await $("#lyrics .line").allTextContents(),
          song.sections.flatMap((s) => s.text.split("\n")),
        );
        assert.equal(
          await $(".chorus").count(),
          song.sections.filter((s) => s.chorus).length,
        );
      } else {
        assert.equal(await $(".verse").count(), song.verses.length);
        assert.equal(
          await $(".chorus").count(),
          song.refrain ? song.verses.length : 0,
        );
      }
      assert.equal(await $("#artist").textContent(), song.artist || "");
      assert.equal(await $("#route .lit").count(), i + 1);
      assert.equal(
        await $("#position").textContent(),
        i + 1 + " of " + songs.length,
      );
      if (songs[i + 1])
        assert(
          (await $("#preview").textContent()).includes(songs[i + 1].title),
        );
      for (const [width, height] of [
        [320, 568],
        [844, 390],
        [768, 1024],
        [1440, 900],
        [390, 844],
      ]) {
        await page.setViewportSize({ width, height });
        await fits();
        for (const selector of ["#preview", "#position"]) {
          const box = await $(selector).boundingBox();
          assert(
            Math.abs(box.x + box.width / 2 - width / 2) < 1,
            selector + " not centered at " + width + " on " + song.id,
          );
        }
        assert(
          await page.evaluate(() =>
            [...document.querySelectorAll(".pager a")].every(
              (el) => el.scrollWidth <= el.clientWidth,
            ),
          ),
          "Footer button overflow",
        );
      }
      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight),
      );
      assert(
        await page.evaluate(
          () =>
            document.querySelector("#lyrics .line:last-child") &&
            [...document.querySelectorAll(".line")]
              .at(-1)
              .getBoundingClientRect().bottom <=
              document.querySelector(".pager").getBoundingClientRect().top + 1,
        ),
      );
      await $("#next").click();
    }
    await $("#finish h1").waitFor();
    await $("#finish a").click();
    assert(await $("#resume").isHidden());
    assert.equal(await $("#flakes i").count(), 0);
    await $("#snow").click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => document.querySelector("#snow").disabled);
    await page.reload();
    await $("#list a").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(() =>
        [...document.images].every(
          (img) => img.complete && img.naturalWidth > 0,
        ),
      ),
    );
    await page.goto(url + "#song/" + songs.at(-1).id);
    await $("#reader h1").waitFor();
    assert.equal(await $("#reader h1").textContent(), songs.at(-1).title);
    await page.setViewportSize({ width: 320, height: 568 });
    while (await $("#larger").isEnabled()) await $("#larger").click();
    await fits();
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      cached,
      "cached assets, offline reload, direct links, sizes, all songs and finish verified",
    );
  } finally {
    gate?.disconnect();
    await browser.close();
  }
}
try {
  for (const engine of [chromium, webkit]) await test(engine);
} finally {
  if (!live) server.close();
}
