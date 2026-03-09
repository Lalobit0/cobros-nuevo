export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");

  const SHARE_URL = "https://1drv.ms/x/c/7ffa92fdfaeb46b1/IQAPraq_TSY0QbR1tecs-OJuAW-ayeri_g9mKIvSfwHYQhc?e=3QLdQB";
  const API_URL   = "https://api.onedrive.com/v1.0/shares/u!aHR0cHM6Ly8xZHJ2Lm1zL3gvYy83ZmZhOTJmZGZhZWI0NmIxL0lRQVByYXFfVFNZMFFiUjF0ZWNzLU9KdUFXLWF5ZXJpX2c5bUtJdlNmd0hZUWhjP2U9M1FMZFFC/root/content";
  const DL_URL    = "https://onedrive.live.com/download?resid=7FFA92FDFAEB46B1%21BFAAAD0F264D4134B475B5E72CF8E26E&authkey=%21A3QLdQB&em=2";

  const attempts = [
    { url: API_URL,  headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/octet-stream" } },
    { url: DL_URL,   headers: { "User-Agent": "Mozilla/5.0", "Accept": "*/*" } },
    { url: SHARE_URL,headers: { "User-Agent": "Mozilla/5.0" } },
  ];

  for (const { url, headers } of attempts) {
    try {
      const r = await fetch(url, { headers, redirect: "follow" });
      console.log(`[${url.slice(0,50)}] status: ${r.status}`);
      if (!r.ok) continue;
      const buf   = await r.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes[0] === 0x50 && bytes[1] === 0x4B) {
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        return res.send(Buffer.from(buf));
      }
      console.log("No es XLSX, magic bytes:", bytes[0], bytes[1]);
    } catch(e) {
      console.log("Error:", e.message);
    }
  }

  res.status(502).json({ error: "No se pudo descargar el archivo de OneDrive" });
}
