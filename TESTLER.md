# ModByte Cat 1.0.0 · Test raporu

1 Ocak 2027 · Kaynak sürümü · macOS arm64 · [English](#english)

**Durum** — TypeScript ve Rust derlendi. Apple Silicon üzerinde Tauri geliştirme derlemesi ve `cargo check --locked` başarılı oldu. Dağıtım paketlerinin denetim sonuçları [GitHub Actions](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml) sayfasında yer alır.

## Gerçekleştirilen kontroller

| Kontrol | Sonuç | Kapsam |
| --- | --- | --- |
| TypeScript 5.9.3 | Geçti | Strict denetimi, JavaScript üretimi ve yerel kaynakların taşınması |
| macOS kurulum düzeni | 3/3 | TIFF boyutları ve çözünürlükleri, geçici klasörde gerçek Uygulamalar bağlantısı, örnek Finder verileriyle konum ve arka plan kontrolleri |
| Rust 1.91.1 | 7/7 | Adresler, hata eşleme, yanıt, zaman aşımı, değişen dosya, dosya türü, kesinti ve iptal |
| Node.js 26 | 4/4 | Arayüz denetleyicisi, IP ve port, çeviri ve komutlar, kayıt, maskeleme, uyarı, iptal, yeniden deneme |
| Dosya bütünlüğü | 3/3 | Dosya, süreçler arası aktarım ve yerel TCP bağlantısı üzerinden alınan dosyaların SHA-256 değerleri kaynakla eşleşti |
| Marka dosyaları | Geçti | Kaynak SVG ve PNG, Windows ve macOS simgeleri, yazı tipleri ve lisanslar ZIP asıllarıyla karşılaştırıldı |
| Statik denetimler | Geçti | Rust biçimi, proje tanımı, JSON, Info.plist, YAML yapısı ve iki hedefin varlığı |
| Yol tarayıcısı | Geçti | Temiz yapay dosya kabul edildi, ev klasörü içeren UTF-8 ve UTF-16LE örnekler reddedildi |

Her bütünlük testinde adında boşluk ve Türkçe harf olan yeni bir dosya oluşturuldu. Rust, ham baytları seçilen dosyadan okudu. Python, oluşan çıktıları kaynağın SHA-256 değeriyle karşılaştırdı. 1 MiB tam olarak 1.048.576 bayttır. Girdiler her çalıştırmada rastgele üretilir. Alttaki özetler son çalışmaya özgüdür.

Arayüz kontrolleri, derlenmiş JavaScript üzerinde bellek içi bir belge modeli ve sahte Tauri komutlarıyla çalıştı. Gerçek pencere, işletim sistemi dosya seçicisi veya Rust ile canlı iletişim sınanmadı. Rust zaman aşımı testleri gerçek bir uzak makineye bağlanmadan belirlenmiş hataları, iptal sinyalini, kısa yazmaları ve kısa bir test süresini kullandı.

Yerel alıcı 127.0.0.1 üzerinde 1 bayt, 1 MiB ve 100 MiB aldı. Kapalı port, bağlantıyı yarıda kesme ve aktarımı iptal etme denemelerinde beklenen sonuçlar alındı. Kesinti ve iptal sonrasında birer yeni aktarım başarılı oldu.

Finder düzeni için gerçek bir geçici `.DS_Store` dosyasına iki simgenin konumları ile örnek pencere verileri yazıldı ve geri okundu. Bu testte disk görüntüsü bağlanmadı.

## Bekleyen kontroller

- Gerçek PS4 veya PS5, macOS izin ekranı, Windows 10/11 ve WebView2 kurulum davranışı doğrulanmadı.

## Paketler çıktıktan sonra elle denenecekler

1. Windows’ta hem taşınabilir uygulamayı hem kurucuyu aç. macOS’ta disk görüntüsünden Uygulamalar’a sürükle. Mümkünse Intel ve Apple Silicon üzerinde ayrı ayrı dene.
2. Türkçe ve İngilizcede yazıların kesilmediğini, klavye odağını, hareket azaltmayı ve kanal bağlantılarını kontrol et. Yayın modunu açıp uygulamayı kapat ve yeniden aç. IP ve konsol adları gizli kalmalı.
3. Kendi cihazında dosya seçme, sürükleme, gönderme, iptal ve elle yeniden denemeyi kontrol et. Gönderim sonucunu konsoldan doğrula.
4. macOS’ta ilk bağlantı iznini ve izin kapalıyken hata metnini kontrol et. Yerel Ağ ayarları düğmesinin doğru bölümü açtığını doğrula.

<a name="english"></a>

## English

**1 January 2027 · Source version 1.0.0 · macOS arm64**

TypeScript, the Tauri development build and `cargo check --locked` passed on Apple Silicon. See [GitHub Actions](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml) for distribution checks. All seven standalone Rust tests and four simulated UI tests passed. The UI tests use a simulated document and Tauri commands. They do not launch a native window.

| Check | Result |
| --- | --- |
| macOS installer layout | 3 passed for TIFF size and resolution, the Applications symlink in a temporary folder, and simulated Finder metadata |
| Rust transfer logic | 7 passed, including cancellation, short writes and simulated timeouts |
| TypeScript and UI | 4 passed, including validation, language, privacy, error and retry flows |
| SHA-256 | Matched for 1 byte, 1 MiB and 100 MiB via file copies, OS pipes and loopback TCP, with Turkish characters and spaces in filenames |
| Static checks | Brand assets, configuration, workflow structure and sample path detection passed |

The loopback receiver accepted all three file sizes. The driver detected a closed port, a forced disconnect and cancellation. A fresh transfer succeeded after both the disconnect and cancellation. A temporary `.DS_Store` file preserved the expected Finder window and icon positions.

**Device tests still pending.** Real PS4 and PS5 hardware, the macOS local network permission prompt and the Windows WebView2 installer require separate manual checks.

## Aktarım testi / Transfer test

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

File pump SHA-256 1 acac86c0e609ca906f632b0e2dacccb2b77d22b0621f20ebece1a4835b93f6f0
Pipe SHA-256 1 OK
File pump SHA-256 1048576 b3454746a0b2fd2499d21ceb65e97985769142f8a2992e2cdfcbbd01d333a49d
Pipe SHA-256 1048576 OK
File pump SHA-256 104857600 88d3636513eb061345649b66eefed5cc48440b6363408d771d794bd0323c0000
Pipe SHA-256 104857600 OK
TCP normal 1 ok
TCP normal 1048576 ok
TCP normal 104857600 ok
TCP refused OK
TCP reset 104857600 broken 531856
TCP normal 1 ok
TCP cancel 104857600 stopped 65536
TCP normal 1 ok
```
