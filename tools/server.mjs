import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
const mime = {
  ".js": "text/javascript",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
};
export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost/");
  const file = url.pathname.slice("/fondue-mas/".length) || "index.html";
  try {
    if (
      !url.pathname.startsWith("/fondue-mas/") ||
      !mime[path.extname(file)] ||
      file.includes("..")
    )
      throw Error();
    const content = await fs.readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
export async function start() {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + server.address().port + "/fondue-mas/";
}
