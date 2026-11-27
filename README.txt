TUBE PWA
========

Kurulum / yayınlama:
1. ZIP dosyasını açın.
2. Klasörün içeriğini HTTPS destekleyen bir web sunucusuna yükleyin.
3. Siteyi Chrome, Edge veya desteklenen bir tarayıcıda açın.
4. Tarayıcı menüsünden "Uygulamayı yükle" / "Ana ekrana ekle" seçeneğini kullanın.

Önemli:
- PWA ve Service Worker, localhost veya HTTPS üzerinde çalışır; file:// üzerinden çalışmaz.
- Service Worker uygulama kabuğunu önbelleğe alır. Uygulamanın video, yayın ve harici servis gibi internet gerektiren özellikleri çevrimdışıyken çalışmayabilir.
- Favicon ve uygulama ikonları aynı Tube simgesini kullanır.

----------------------------------------------------------------
ALTYAZI — VERCEL KURULUMU
----------------------------------------------------------------
Altyazılar /api/subtitles uç noktası üzerinden üretilir. Gemini API
anahtarı api/subtitles.js dosyasında sabit tanımlıdır; Vercel ortam
değişkeni (GEMINI_API_KEY) girmen gerekmez.

Not: Anahtar sunucu dosyasına sabit yazıldığı için bu depoyu herkese açık
paylaşırsan anahtar da görünür. Google Cloud'da API kısıtlaması ve kota
limiti kullanman önerilir.

