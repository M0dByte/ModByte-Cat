# ModByte Cat 1.0.0 · Test raporu

1 Ocak 2027 · Kaynak sürümü · macOS arm64 · [English](#english)

**Durum** — TypeScript derlendi. Bağımsız Rust aktarım kodu derlendi. Masaüstü uygulamasının tamamı ve dağıtım paketleri henüz doğrulanmadı. Arşivde EXE veya DMG bulunmaz.

## Gerçekleştirilen kontroller

| Kontrol | Sonuç | Kapsam |
| --- | --- | --- |
| TypeScript 5.9.3 | Geçti | Strict denetimi, JavaScript üretimi ve yerel kaynakların taşınması |
| macOS kurulum düzeni | 3/3 | TIFF boyutları ve çözünürlükleri, geçici klasörde gerçek Uygulamalar bağlantısı, örnek Finder verileriyle konum ve arka plan kontrolleri |
| Rust 1.91.1 | 7/7 | Adresler, hata eşleme, yanıt, zaman aşımı, değişen dosya, dosya türü, kesinti ve iptal |
| Node.js 26 | 4/4 | Arayüz denetleyicisi, IP ve port, çeviri ve komutlar, kayıt, maskeleme, uyarı, iptal, yeniden deneme |
| Dosya bütünlüğü | 3/3 | Dosyadan dosyaya ve bağımsız süreçler arasında işletim sistemi borusu üzerinden SHA-256 eşleşti |
| Marka dosyaları | Geçti | Kaynak SVG ve PNG, Windows ve macOS simgeleri, yazı tipleri ve lisanslar ZIP asıllarıyla karşılaştırıldı |
| Statik denetimler | Geçti | Rust biçimi, proje tanımı, JSON, Info.plist, YAML yapısı ve iki hedefin varlığı |
| Yol tarayıcısı | Geçti | Temiz yapay dosya kabul edildi, ev klasörü içeren UTF-8 ve UTF-16LE örnekler reddedildi |

Her bütünlük testinde adında boşluk ve Türkçe harf olan yeni bir dosya oluşturuldu. Rust, ham baytları seçilen dosyadan okudu. Python, oluşan çıktıları kaynağın SHA-256 değeriyle karşılaştırdı. 1 MiB tam olarak 1.048.576 bayttır. Girdiler her çalıştırmada rastgele üretilir. Alttaki özetler son çalışmaya özgüdür.

Arayüz kontrolleri, derlenmiş JavaScript üzerinde bellek içi bir belge modeli ve sahte Tauri komutlarıyla çalıştı. Gerçek pencere, işletim sistemi dosya seçicisi veya Rust ile canlı iletişim sınanmadı. Rust zaman aşımı testleri gerçek bir uzak makineye bağlanmadan belirlenmiş hataları, iptal sinyalini, kısa yazmaları ve kısa bir test süresini kullandı.

Kurulum testlerinde Finder penceresi açılmadı. Yerel ortamda dmgbuild indirilemedi. Disk görüntüsü oluşturma ve gerçek sürükle-bırak kurulumu bekliyor.

## Bekleyen kontroller

- Ortam 127.0.0.1 adresinde port açmayı reddetti. Gerçek TCP aktarımı, açık ve kapalı port, zorlanmış TCP kesintisi, TCP sırasında iptal ve elle yeniden deneme dahil tests/check.py içindeki soket testleri bekliyor.
- crates.io erişilemedi. Yerel önbellekte gerekli bağımlılıklar yoktu. Tauri masaüstü katmanı için cargo check tamamlanamadı. Başarılı çevrimiçi çözümleme henüz yapılmadığından bağımlılık kilitleri yok.
- GitHub Actions iş akışı henüz çalıştırılmadı. Taşınabilir EXE, NSIS kurucu, Universal DMG, imza kontrolü, gerçek ikili dosyalarda kullanıcı adı ve klasör taraması bekliyor.
- Gerçek PS4 veya PS5, macOS izin ekranı, Windows 10/11 ve WebView2 kurulum davranışı doğrulanmadı.

## Paketler çıktıktan sonra elle denenecekler

1. Windows’ta hem taşınabilir uygulamayı hem kurucuyu aç. macOS’ta disk görüntüsünden Uygulamalar’a sürükle. Mümkünse Intel ve Apple Silicon üzerinde ayrı ayrı dene.
2. Türkçe ve İngilizcede yazıların kesilmediğini, klavye odağını, hareket azaltmayı ve kanal bağlantılarını kontrol et. Yayın modunu açıp uygulamayı kapat ve yeniden aç. IP ve konsol adları gizli kalmalı.
3. Kendi cihazında dosya seçme, sürükleme, gönderme, iptal ve elle yeniden denemeyi kontrol et. Gönderim sonucunu konsoldan doğrula.
4. macOS’ta ilk bağlantı iznini ve izin kapalıyken hata metnini kontrol et. Yerel Ağ ayarları düğmesinin doğru bölümü açtığını doğrula.

<a name="english"></a>

## English

**1 January 2027 · Source version 1.0.0 · macOS arm64**

TypeScript compiled successfully. All seven standalone Rust tests and four simulated UI tests passed. The UI tests use a simulated document and Tauri commands. They do not launch a native window.

| Check | Result |
| --- | --- |
| macOS installer layout | 3 passed for TIFF size and resolution, the Applications symlink in a temporary folder, and simulated Finder metadata |
| Rust transfer logic | 7 passed, including cancellation, short writes and simulated timeouts |
| TypeScript and UI | 4 passed, including validation, language, privacy, error and retry flows |
| SHA-256 | Matched for 1 byte, 1 MiB and 100 MiB via file copies and OS pipes, with Turkish characters and spaces in filenames |
| Static checks | Brand assets, configuration, workflow structure and sample path detection passed |

**Pending checks.** The environment prevented the test receiver from binding a loopback socket. TCP transfers, disconnects and retries over a live socket remain unverified. The Rust dependencies were unavailable and the full Tauri check could not complete. GitHub Actions has not produced the Windows or macOS packages. Binary path inspection, signature checks and device tests are pending.

The DMG tests used simulated Finder metadata. The actual disk image and installation remain unverified. After packaging, test both Windows launch options, macOS installation on Intel and Apple Silicon, the local network permission prompt, and a transfer to your own device. Check both languages, keyboard focus, privacy after restarting, file selection, drag and drop, cancellation and manual retry.

## Son çevrimdışı çalışma / Latest offline run

```text
running 7 tests
test tests::errors ... ok
test tests::reply ... ok
test tests::targets ... ok
test tests::timeout_uses_one_attempt_and_allows_manual_retry ... ok
test tests::changed_file_is_rejected_before_transfer ... ok
test tests::selection ... ok
test tests::partial_stall_cancel_retry ... ok

test result: ok. 7 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.05s

File pump SHA-256 1 7d8c5da7fd418379048e430b33dc8ffcda739e44326b8a5d647dc0ad81ed2157
Pipe SHA-256 1 OK
File pump SHA-256 1048576 3de5e83610a142f8b562c9f308ef9baacae029d32b52e8b47e6151a6911ed15a
Pipe SHA-256 1048576 OK
File pump SHA-256 104857600 c08044a69533fccacbab72a697c4bf38b8fc9cdfdf79b72b0ae139befe6c3044
Pipe SHA-256 104857600 OK
✔ bridge simulation: cancel, retry, failure, privacy, ELF warning and save (44.119417ms)
✔ local IPv4, ports and mandatory fields (1.122375ms)
✔ stream mode and response redaction (0.17275ms)
✔ real controls, translations, errors and IPC bindings (0.348375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 173.6725
test_artwork (__main__.Installer.test_artwork) ... ok
test_layout (__main__.Installer.test_layout) ... ok
test_real_shortcut_and_missing_background (__main__.Installer.test_real_shortcut_and_missing_background) ... ok

----------------------------------------------------------------------
Ran 3 tests in 0.012s

OK
```
