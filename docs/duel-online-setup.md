# 1v1 düello: canlı sitede açmak

Kod hazır; canlıda iki cihazın aynı odayı görmesi için ücretsiz bir Redis deposu gerekir. Bunu yalnız hesap sahibi yapabilir.

1. Vercel panelinde `quizlora` projesini aç → **Storage** → **Create Database** → **Upstash for Redis** (ücretsiz plan). Projeye bağla; Production ortamını seç.
2. Vercel bağlarken ortam değişkenlerini ekler: `KV_REST_API_URL` ve `KV_REST_API_TOKEN` (veya `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). Başka ayar gerekmez.
3. Yeni bir yayın yap. `api/duel.js` Vercel fonksiyonu olarak çalışır; depo yoksa `503 not-configured` döner ve sayfa "Çevrimiçi düello bu sunucuda henüz açılmadı" der.

Notlar
- Hesaplar bugün yalnız tarayıcıda tutulduğu için sunucu hesabı doğrulamaz; hesaplı oyuncu adıyla ve "Hesap" etiketiyle görünür.
- Odalar en çok yaklaşık 25 dakika saklanır (`waitMs`, `doneMs`). Ayarlar `dist/assets/duel-config.js` dosyasında.
- Ücretsiz Upstash planının günlük istek sınırı vardır; her oyuncu maç sırasında yaklaşık saniyede bir istek gönderir (`pollMs`).

Yerelde denemek: `node scripts/games-check/server.cjs`, sonra http://localhost:3000/#/duello adresini bir normal pencerede, bir de gizli pencerede (ya da başka bir tarayıcıda) aç. Aynı tarayıcının iki sekmesi aynı oyuncu sayılır.
