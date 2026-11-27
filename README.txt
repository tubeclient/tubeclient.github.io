TUBE PWA/CLİENT
========

Kurulum / yayınlama:
1. ZIP dosyasını açın.
2. Klasörün içeriğini HTTPS destekleyen bir web sunucusuna yükleyin.
3. Siteyi Chrome, Edge veya HTTPS desteklenen bir tarayıcıda açın.
4. Tarayıcı menüsünden "Uygulamayı yükle" / "Ana ekrana ekle" seçeneğini kullanın.

Önemli:
- PWA ve Service Worker, localhost veya HTTPS üzerinde çalışır; file:// üzerinden çalışmaz.
- Service Worker uygulama kabuğunu önbelleğe alır. Uygulamanın video, yayın ve harici servis gibi internet gerektiren özellikleri çevrimdışıyken çalışmayabilir.
- Favicon ve uygulama ikonları aynı Tube simgesini kullanır.

----------------------------------------------------------------
ALTYAZI — VERCEL/NETLİFY KURULUMU (anahtar sunucuda)
----------------------------------------------------------------
Altyazılar(sadece vercel/netlify için) /api/subtitles uç noktası üzerinden üretilir; Gemini anahtarı
tarayıcıya gönderilmez.

1) Vercel > Proje > Settings > Environment Variables:
     GEMINI_API_KEY = <aistudio.google.com/apikey anahtarın>
   (İstersen) GEMINI_MODEL = gemini-2.5-flash
   (İstersen) ALLOWED_ORIGINS = https://tubeclient.vercel.app,https://...
2) Yeniden deploy et (env değişkenleri deploy'dan sonra geçerli olur).
3) Anahtarı Google Cloud'da yalnızca "Generative Language API" ile kısıtla
   (HTTP referrer kısıtı sunucu isteklerinde çalışmaz).

Not: Bu uç, izinli kaynaklar dışından gelen istekleri reddeder ve video
kimliği/zaman aralığını doğrular; yine de kotanı izlemen önerilir.
