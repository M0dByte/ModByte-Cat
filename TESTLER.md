# ModByte Cat · Test raporu

1 Ocak 2027 · Kaynak sürümü · macOS arm64 · [English](#english)

**Durum** — TypeScript ve Rust derlendi. Apple Silicon üzerinde Tauri geliştirme derlemesi ve `cargo check --locked` başarılı oldu. Dağıtım paketlerinin denetim sonuçları [GitHub Actions](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml) sayfasında yer alır.

## 1.0.1 için ek kontroller

- Finder arka planındaki iki etiket alanı, standart ve Retina çözünürlüklerinde açık mavi. Uygulama ve Uygulamalar klasörü aynı konumda. Görsel, pencere ve klasör bağlantısı için üç yerel test geçti.
- Yerel TCP alıcısı bağlantıyı kabul ettikten sonra veri okumayı bıraktı. Aktarım ilerleme olmadığı için durdu. Elle başlatılan sonraki aktarım başarılı oldu.
- Arayüz simülasyonu, ana ekran ve Hakkında bölümünden YouTube, Telegram ve X komutlarını doğruladı. Bağlantı zaman aşımı, 15 saniyelik duraklama ve macOS yerel ağ izni hataları ayrı ayrı sınandı.
- macOS iş akışı, bağlı disk görüntüsündeki uygulamayı geçici bir klasöre kopyalayıp içeriğini karşılaştırır ve imzayı yeniden doğrular. Bu adım Finder’da fareyle sürükleme hareketini sınamaz.

### 1.0.0 paketleriyle yapılan cihaz testleri

Apple Silicon üzerinde Finder’da disk görüntüsü açıldı. Uygulamalar bağlantısı ve kopyalanan uygulama doğrulandı. Yerel alıcıya 1 MiB ve 100 MiB gönderildi ve özetler karşılaştırıldı. İptal, yeniden gönderme ve bağlantı hataları denendi.

Paylaşılan Windows test raporuna göre kurulumlu ve taşınabilir x64 paketlerinin her biri 13 temel kontrolden geçti. Taşınabilir sürümde sosyal bağlantıların tarayıcıda açılması ve zaman aşımı ayrıca tekrarlanmadı. Fiziksel konsol ve macOS yerel ağ izin penceresi bu sonuçların kapsamı dışında.

## 1.0.0 kaynak kodu kontrolleri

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

<a name="english"></a>

## English

### Additional checks for 1.0.1

- Both Finder label areas have a light blue background at standard and Retina resolutions. All three local layout tests passed.
- A loopback receiver accepted a TCP connection and stopped reading. The sender reported a stalled transfer. A manually started transfer then succeeded.
- Simulated UI tests checked all three social link commands in the footer and About dialog, connection and idle timeouts, and the macOS network permission error.
- The macOS workflow copies the mounted app to a temporary folder, compares its contents and verifies its signature again. This step does not exercise a mouse drag in Finder.

### Device checks on the 1.0.0 packages

On Apple silicon, Finder opened the disk image. The Applications link and copied app were verified. Local 1 MiB and 100 MiB transfers matched their source hashes. Cancellation, retry and connection errors were exercised.

The supplied Windows report recorded 13 passing checks per x64 package. External browser links and timeouts were not separately repeated on the portable build. Physical consoles and the native macOS local network prompt remain unverified.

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
