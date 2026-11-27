// Altyazı proxy'si: Gemini anahtarı yalnızca Vercel ortam değişkeninde (GEMINI_API_KEY) tutulur.
// Tarayıcı bu uca POST atar; istemci anahtarı görmez.

const CH = 180; // 3 dakikalık parçalar (Vercel süre sınırı için kısa tutuldu)
const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const ALLOWED_MODELS = ["gemini-3.1-flash-lite", "gemini-3.1-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ||
  "https://tubeclient.vercel.app,https://checkmyageifyoucanturkey.netlify.app,http://localhost:3000")
  .split(",").map((s) => s.trim()).filter(Boolean);

const LANGS = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français", es: "Español",
  it: "Italiano", ru: "Русский", ar: "العربية", ja: "日本語", ko: "한국어",
  same: null,
};

function promptFor(lang) {
  const target = lang === "same"
    ? "videodaki konuşmanın kendi dilinde, yani çeviri yapmadan"
    : LANGS[lang] + " diline çevirerek";
  return "Bu video parçasındaki konuşmaları " + target + " altyazı olarak yaz. Kurallar: her satır en fazla yaklaşık 80 karakter ve 1–6 saniye olsun; yalnızca söylenenleri yaz, müzik veya ses efekti açıklaması ekleme; yazar adı ya da açıklama ekleme. Zaman damgalarını MM:SS (1 saati aşarsa H:MM:SS) biçiminde, videonun BAŞINDAN itibaren ver. Konuşma yoksa boş bir dizi döndür.";
}

function send(res, status, obj) {
  res.status(status).setHeader("Content-Type", "application/json").send(JSON.stringify(obj));
}

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  if (!ALLOWED_ORIGINS.includes(origin)) {
    return send(res, 403, { error: { message: "Bu kaynaktan istek kabul edilmiyor." } });
  }
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") return send(res, 405, { error: { message: "Yalnızca POST." } });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return send(res, 500, { error: { message: "Sunucuda GEMINI_API_KEY tanımlı değil." } });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (_) { b = null; } }
  if (!b || typeof b !== "object") return send(res, 400, { error: { message: "Geçersiz istek." } });

  // Girdi doğrulama: rastgele/kötüye kullanım isteklerini Gemini'ye iletme.
  const videoId = String(b.videoId || "");
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return send(res, 400, { error: { message: "Geçersiz video kimliği." } });

  const start = Math.floor(Number(b.start));
  const end = Math.ceil(Number(b.end));
  const duration = Number(b.duration) || 0;
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start ||
      end - start > CH + 30 || start > 86400) {
    return send(res, 400, { error: { message: "Geçersiz zaman aralığı." } });
  }

  const lang = Object.prototype.hasOwnProperty.call(LANGS, b.lang) ? b.lang : "tr";
  const model = ALLOWED_MODELS.includes(b.model) ? b.model : DEFAULT_MODEL;

  const part = { file_data: { file_uri: "https://www.youtube.com/watch?v=" + videoId } };
  if (!(duration && duration <= CH + 30)) {
    part.video_metadata = { start_offset: start + "s", end_offset: end + "s" };
  }

  const body = {
    contents: [{ parts: [part, { text: promptFor(lang) }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: { start: { type: "STRING" }, end: { type: "STRING" }, text: { type: "STRING" } },
          required: ["start", "end", "text"],
        },
      },
    },
  };

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(55000),
      }
    );
    const data = await r.json().catch(() => ({}));
    return send(res, r.status, data);
  } catch (e) {
    return send(res, 502, { error: { message: "Gemini'ye ulaşılamadı: " + (e.message || "bilinmeyen hata") } });
  }
}
