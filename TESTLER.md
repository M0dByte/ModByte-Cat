# ModByte Cat 1.0.0 · Test raporu

1 Ocak 2027 · Kaynak sürümü · macOS arm64

**Durum** — TypeScript derlendi. Bağımsız Rust aktarım kodu derlendi. Masaüstü uygulamasının tamamı ve dağıtım paketleri henüz doğrulanmadı. Arşivde EXE veya DMG bulunmaz.

## Gerçekleştirilen kontroller

| Kontrol | Sonuç | Kapsam |
| --- | --- | --- |
| TypeScript 5.9.3 | Geçti | Strict denetimi, JavaScript üretimi ve yerel kaynakların taşınması |
| Rust 1.91.1 | 7/7 | Adresler, hata eşleme, yanıt, zaman aşımı, değişen dosya, dosya türü, kesinti ve iptal |
| Node.js 26 | 4/4 | Arayüz denetleyicisi, IP ve port, çeviri ve komutlar, kayıt, maskeleme, uyarı, iptal, yeniden deneme |
| Dosya bütünlüğü | 3/3 | Dosyadan dosyaya ve bağımsız süreçler arasında işletim sistemi borusu üzerinden SHA-256 eşleşti |
| Marka dosyaları | Geçti | Kaynak SVG ve PNG, Windows ve macOS simgeleri, yazı tipleri ve lisanslar ZIP asıllarıyla karşılaştırıldı |
| Statik denetimler | Geçti | Rust biçimi, proje tanımı, JSON, Info.plist, YAML yapısı ve iki hedefin varlığı |
| Yol tarayıcısı | Geçti | Temiz yapay dosya kabul edildi, ev klasörü içeren UTF-8 ve UTF-16LE örnekler reddedildi |

Her bütünlük testinde adında boşluk ve Türkçe harf olan yeni bir dosya oluşturuldu. Rust, ham baytları seçilen dosyadan okudu. Python, oluşan çıktıları kaynağın SHA-256 değeriyle karşılaştırdı. 1 MiB tam olarak 1.048.576 bayttır. Girdiler her çalıştırmada rastgele üretilir. Alttaki özetler son çalışmaya özgüdür.

Arayüz kontrolleri, derlenmiş JavaScript üzerinde bellek içi bir belge modeli ve sahte Tauri komutlarıyla çalıştı. Gerçek pencere, işletim sistemi dosya seçicisi veya Rust ile canlı iletişim sınanmadı. Rust zaman aşımı testleri gerçek bir uzak makineye bağlanmadan belirlenmiş hataları, iptal sinyalini, kısa yazmaları ve kısa bir test süresini kullandı.

## Bekleyen kontroller

- Ortam 127.0.0.1 adresinde port açmayı reddetti. Gerçek TCP aktarımı, açık ve kapalı port, zorlanmış TCP kesintisi, TCP sırasında iptal ve elle yeniden deneme dahil tests/check.py içindeki soket testleri bekliyor.
- crates.io erişilemedi. Yerel önbellekte gerekli bağımlılıklar yoktu. Tauri masaüstü katmanı için cargo check tamamlanamadı. Başarılı çevrimiçi çözümleme henüz yapılmadığından bağımlılık kilitleri yok.
- GitHub deposu ve erişimi sağlanmadı. İş akışı çalışmadı. Taşınabilir EXE, NSIS kurucu, Universal DMG, imza kontrolü, gerçek ikili dosyalarda kullanıcı adı ve klasör taraması bekliyor.
- Gerçek PS4 veya PS5, macOS izin ekranı, Windows 10/11 ve WebView2 kurulum davranışı doğrulanmadı.

## Paketler çıktıktan sonra elle denenecekler

1. Windows’ta hem taşınabilir uygulamayı hem kurucuyu aç. macOS’ta disk görüntüsünden Uygulamalar’a sürükle. Mümkünse Intel ve Apple Silicon üzerinde ayrı ayrı dene.
2. Türkçe ve İngilizcede yazıların kesilmediğini, klavye odağını, hareket azaltmayı ve kanal bağlantılarını kontrol et. Yayın modunu açıp uygulamayı kapat ve yeniden aç. IP ve konsol adları gizli kalmalı.
3. Kendi cihazında dosya seçme, sürükleme, gönderme, iptal ve elle yeniden denemeyi kontrol et. Gönderim sonucunu konsoldan doğrula.
4. macOS’ta ilk bağlantı iznini ve izin kapalıyken hata metnini kontrol et. Yerel Ağ ayarları düğmesinin doğru bölümü açtığını doğrula.

## Son çevrimdışı çalışmanın çıktısı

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

File pump SHA-256 1 50868f20258bbc9cce0da2719e8654c108733dd2f663b8737c574ec0ead93eb3
Pipe SHA-256 1 OK
File pump SHA-256 1048576 0b1582ee2616943444f513c0d17943ee4381ac1b550709a27d43871282c8a7f4
Pipe SHA-256 1048576 OK
File pump SHA-256 104857600 5d9c2c8acfdba15d2a25b71498301b0389873236741edad94704da2eb79f3ee1
Pipe SHA-256 104857600 OK
✔ bridge simulation: cancel, retry, failure, privacy, ELF warning and save (60.278834ms)
✔ local IPv4, ports and mandatory fields (2.850084ms)
✔ stream mode and response redaction (0.487875ms)
✔ real controls, translations, errors and IPC bindings (0.868375ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 253.40625
```
