// LibreSpeed uyumlu test ucu (Vercel). vercel.json /backend/* isteklerini buraya yönlendirir:
//   /backend/garbage.php?ckSize=N  -> N MB rastgele veri (indirme)
//   /backend/empty.php             -> boş yanıt (ping + yükleme)
//   /backend/getIP.php             -> istemci IP'si
const CHUNK = Buffer.allocUnsafe(64 * 1024);
for (let i = 0; i < CHUNK.length; i++) CHUNK[i] = (Math.random() * 256) | 0;

module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Encoding,Content-Type");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("Pragma", "no-cache");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }

  const url = new URL(req.url, "http://x");
  const f = (url.searchParams.get("f") || "").toLowerCase();

  if (f === "garbage.php") {
    const mb = Math.min(Math.max(parseInt(url.searchParams.get("ckSize"), 10) || 4, 1), 100);
    let left = mb * 1024 * 1024;
    res.setHeader("Content-Description", "File Transfer");
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", "attachment; filename=random.dat");
    res.setHeader("Content-Transfer-Encoding", "binary");
    res.setHeader("Content-Length", String(left));
    req.on("close", () => { left = 0; });
    const pump = () => {
      while (left > 0) {
        const n = Math.min(left, CHUNK.length);
        left -= n;
        if (!res.write(n === CHUNK.length ? CHUNK : CHUNK.subarray(0, n))) { res.once("drain", pump); return; }
      }
      res.end();
    };
    return pump();
  }

  if (f === "empty.php") {
    req.on("data", () => {});
    req.on("end", () => { res.setHeader("Connection", "keep-alive"); res.statusCode = 200; res.end(); });
    req.on("error", () => res.end());
    return;
  }

  if (f === "getip.php") {
    const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({ processedString: ip, rawIspInfo: "" }));
  }

  res.statusCode = 404;
  res.end("not found");
};
