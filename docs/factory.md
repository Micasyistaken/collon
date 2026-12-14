# Collon yerel içerik üreticisi

Windows x64, proje kökünde PowerShell. Mevcut kurulum hazır. Özel bot verisi `data/quizlora-bot.json` (veya QUIZLORA_DATA_FILE), 148 aktif kategori ve doğrulanmış kayıtlar korunmalı. Boş bir Git klonu bu kayıtları, özel kanıtları veya modeli içermez. Yayımlanmış statik sürüm bunlar olmadan çalışır. Kaynak URL ve sürümleri `src/sources/factory.js`, `src/factory/catalog.js`, `src/factory/sport.js` ve yerel `validated/<hash>/manifest.json` içinde. data/factory dizinini gizli tutun ve yedekleyin.

## İşletim

```powershell
node scripts/factory.js status
node scripts/factory.js start
node scripts/factory.js pause
node scripts/factory.js resume
node scripts/factory.js start
node scripts/factory.js stop
node scripts/factory.js resume
node scripts/factory.js quarantine
node scripts/factory.js recheck
node scripts/factory.js verify
node scripts/factory.js simulate
npm test
npm run build
```

Bunlar ayrı komutlardır. start tek parti çalıştırır. pause ve stop başka bir terminalden aktif işi sonlandırır ve yenisini engeller. resume kilidi kaldırır. Tamamlanan dosyalar korunur. recheck spor sınırını büyütmeden derler, eksik kaynakları alabilir. benchmark yalnızca önbelleksiz editör görevlerini çalıştırır. Her iki durumda da model çıktısı sadece drafts dizinindedir. Yalnızca kanıt bağlantılı deterministik içerik oyuna girer.

Varsayılanlar `src/factory/defaults.json`. Yerel değişiklikleri `data/factory/settings.json` dosyasına JSON olarak koyun. Tek iş 180 saniye, 18 kaynak isteği, 180 ek spor adayı (üst sınır 750), 2 model çağrısı, 3 CPU iş parçacığı. Sabit toplu WDI tablosu 180 sınırına dahil değildir. Modeli devre dışı bırakmak için invocations değerini 0 yapın. 350 MiB çalışma bütçesi model ve çalışma ortamını kapsamaz. 500 KiB tek paket ve ayrıca toplam sürüm dizini sınırı vardır. Donanım güç veya sıcaklık sınırı uygulanmaz.

Otomatik üretim kapalıdır. Komutları görmek için `node scripts/factory.js help`, oyun kapsamı için `node scripts/factory.js games` kullanın. Kesilen bir işi resume komutu yeniden başlatabilir.

## Sürüm

```powershell
$s = node scripts/factory.js status | ConvertFrom-Json
$v = $s.latest.version
node scripts/factory.js verify $v
if ($LASTEXITCODE) { throw 'Paket doğrulanamadı' }
$day = [DateTime]::UtcNow.AddDays(7).ToString('yyyy-MM-dd')
node scripts/factory.js publish $v $day
if ($LASTEXITCODE) { throw 'Sürüm eklenemedi' }
node scripts/factory.js simulate
npm test
npm run build
```

Yalnız yeni bir aday ve son kayıttan sonraki boş UTC tarihi için, manifest ve karantinayı inceleyerek kullanın. Mevcut 16 Aralık paketini tekrar eklemeyin. Verify özel adayı, simulate yerel sürüm listesini sınar. Gerçek dağıtımdan önce başlangıç tarihi geçtiyse yeniden tarihlemek için geçmişi düzenlemeyin. Kullanıcılara gösterilmemiş eski bir adayın uygunluğu ayrıca incelenmelidir. Geri alma için son sürümün tam hash değerini kullanın.

```powershell
# Henüz başlamamış son sürümü çıkar
node scripts/factory.js rollback $v
# Alternatif olarak önceki içeriği gelecekte yeniden etkinleştir
node scripts/factory.js rollback $v $day
```

Bunlar yalnız yerel dist değişiklikleridir. Vercel yayını ayrıca yetki gerektirir. İlk dosya hash'i içerik bütünlüğü sağlar, yayıncı kimliğini kanıtlayan dijital imza değildir.

## Yeni makinede isteğe bağlı bağımlılıklar

```powershell
New-Item -ItemType Directory -Force data/factory/models
npm install --prefix data/factory/runtime --ignore-scripts --omit=optional --no-fund --no-audit node-llama-cpp@3.22.4 @node-llama-cpp/win-x64@3.22.4 sharp@0.34.5 @img/sharp-win32-x64@0.34.5
curl.exe -fLsS --max-filesize 1117320736 --max-time 600 -o data/factory/models/qwen.gguf 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf'
Get-FileHash data/factory/models/qwen.gguf
```

Qwen2.5-1.5B-Instruct Q4_K_M, Apache 2.0. SHA-256 `6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e` zorunlu. Sharp fotoğraflar için gereklidir. Yerel modelin yokluğu metin taslağı işini erteler. 

## Kapsam

[Önceki 41 oyunluk ölçüm](daily-master-capacity.md) içindeki son havuzlar bu çalışmanın başlangıcıdır. 36 değişmeyen oyun için önce ve sonra aynıdır. Diğer beş oyun ve sonuçlar [durum kaydında](../COLLON_CONTENT_FACTORY_STATUS.md).
## Günlük motor kontrolü ve manuel menü

Windows'ta Collon.cmd dosyasını açın. Menü açılışı üretim başlatmaz. İş sırasında pencereyi açık tutun. Oyunun görünen İngilizce adını veya kimliğini kullanabilirsiniz.

```powershell
node scripts/factory.js games
node scripts/factory.js start --all --profile quick
node scripts/factory.js start --game "Daily Roll"
node scripts/factory.js start --category logic
node scripts/factory.js start --weakest
node scripts/factory.js start --all --profile deep --limit 750 --duration 30
node scripts/factory.js report
node scripts/factory.js verify-words
```

Profiller sırasıyla 7, 60, 365 günlük yerel motor kontrolü yapar. Varsayılan balanced. Ortak takvim kontrolü bütün motorları çalıştırır, sonuçta yalnız seçilen oyunlar listelenir. Bu işlem yeni statik soru sayılmaz. Tarihli oyunların özel kurallarını scripts/daily-capacity.mjs doğrular. Son kontrol data/factory/last-window.json içindedir. report tam simulate ölçümünü okur. --limit kontrol günü ve yeni kelime/spor adayları için üst sınırdır, toplu veri kayıtlarının toplamı değildir. --duration dakika cinsinden süre sınırıdır. Tüm profiller CPU kullanır. Zayıflık sıralaması örneklemdeki farklı anahtar sayısını temel alır.

Yeni kelime adayları için src/factory/words.json ve mevcut yerel sözlük kesişimi kullanılır. Uygun yeni adaylar varsa verify-words çıktısındaki tam hash ve son sürümden sonraki UTC tarihiyle publish-words komutunu kullanın. Bu sadece yerel dosya hazırlar. Varsayılan publish komutu olgusal pakete aittir. Oyun motorları üretimden bağımsız çalışır. Codex veya ücretli API gerekmez.
