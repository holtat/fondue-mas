// WebKit's simulated offline switch blocks navigations before the worker
// gets a fetch event. For a live run, close a local tunnel instead.
// Limit the tunnel to the HTTPS site being tested, and leave TLS end to end.
import http from "node:http";
import net from "node:net";

export async function connectionTo(site) {
  const target = new URL(site);
  if (target.protocol !== "https:") throw Error("Live test requires HTTPS");
  const sockets = new Set();
  const tunnel = http.createServer((req, res) => {
    res.writeHead(403);
    res.end();
  });
  tunnel.on("connect", (req, client, head) => {
    const port = Number(target.port) || 443;
    if (req.url !== target.hostname + ":" + port) return client.destroy();
    const upstream = net.connect(port, target.hostname, () => {
      client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      if (head.length) upstream.write(head);
      upstream.pipe(client);
      client.pipe(upstream);
    });
    const close = () => {
      client.destroy();
      upstream.destroy();
      sockets.delete(close);
    };
    sockets.add(close);
    for (const socket of [upstream, client]) {
      socket.on("close", close);
      socket.on("error", close);
    }
  });
  await new Promise((resolve) => tunnel.listen(0, "127.0.0.1", resolve));
  return {
    server: "http://127.0.0.1:" + tunnel.address().port,
    disconnect() {
      if (tunnel.listening) tunnel.close();
      for (const close of sockets) close();
    },
  };
}
