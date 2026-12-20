import { qrcode } from "../assets/qrcode.js";
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import jsQR from "jsqr";
import assert from "node:assert/strict";
const url = new URL(process.argv[2] || "https://holtat.github.io/fondue-mas/")
  .href;
const qr = qrcode(0, "M");
qr.addData(url);
qr.make();
const svg = qr.createSvgTag(24);
const png = await sharp(Buffer.from(svg)).png().toBuffer();
const { data, info } = await sharp(png)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
assert.equal(
  jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
  url,
);
await writeFile("fondue-mas-qr.png", png);
console.log("Verified QR code for", url);
