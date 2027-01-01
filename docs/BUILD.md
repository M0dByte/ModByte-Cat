# Derleme ve test / Build and test

**Gereksinimler / Prerequisites** · Node.js 22+, npm, Rust stable (1.97+) with rustup, Python 3.11+. Windows requires Visual Studio C++ Build Tools, Windows SDK and WebView2. macOS requires Xcode Command Line Tools. See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

**Windows PowerShell** · Proje kökünde / From the project root

```powershell
rustup target add x86_64-pc-windows-msvc
npm ci
npm test
python tests/check.py
cargo check --locked --manifest-path src-tauri/Cargo.toml
npm run tauri -- build --no-bundle --target x86_64-pc-windows-msvc
```

**macOS Terminal** · Proje kökünde / From the project root

```sh
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm ci
npm test
python3 tests/check.py
cargo check --locked --manifest-path src-tauri/Cargo.toml
MACOSX_DEPLOYMENT_TARGET=13.0 npm run tauri -- build --no-bundle --target universal-apple-darwin
```

Geliştirme için / Development run — `npm run tauri -- dev`

Yerel derlemeler geliştirme ve test içindir. Dağıtım paketlerini GitHub Actions üretir. Node ve Rust bağımlılıkları `package-lock.json` ve `src-tauri/Cargo.lock` dosyalarında sabitlenmiştir.

Use local builds for development and testing. GitHub Actions produces the distribution files. The repository pins dependencies in `package-lock.json` and `src-tauri/Cargo.lock`.

**Sahte alıcı / Test receiver**

```sh
python3 tests/receiver.py received.bin
```

Windows’ta python3 yerine python kullan. Alıcı 120 saniye boyunca yalnız bu bilgisayarda tek bağlantı bekler. Yazdırılan adresi ve portu uygulamaya gir, küçük bir test dosyası gönder. Yeni bir çıktı adı kullan. Dosya çalıştırılmaz. Otomatik testler için tests/check.py dosyasını çalıştır. Port açmadan test için --offline ekle.

On Windows use python instead of python3. The receiver waits 120 seconds for one loopback connection, writes to a new file and never executes it. Enter the printed IP and port in the app and send a small test file. Run tests/check.py for automated checks. Add --offline to omit TCP tests.

## GitHub Actions

1. Proje dosyalarını ve gizli `.github` klasörünü depo kökünde tut. / Keep the project files and the hidden `.github` folder at the repository root.
2. main veya build/modbyte-cat dalına gönderim, v ile başlayan etiket ya da Actions > ModByte Cat > Run workflow işlemi iki işi başlatır. / Push to main or build/modbyte-cat, push a v-prefixed tag, or use Actions > ModByte Cat > Run workflow.
3. Testler ve paket kontrolleri geçince ilgili çalışmanın Artifacts bölümünde ModByte-Cat-Windows ve ModByte-Cat-macOS çıkar. / After the tests and package checks pass, download both artifacts from the workflow run. Each includes its SHA256SUMS.txt. The workflow does not publish a public release.
4. Özetleri doğrula. / Verify file digests.

```powershell
Get-FileHash -Algorithm SHA256 .\ModByte-Cat-Windows-x64.exe
Get-FileHash -Algorithm SHA256 .\ModByte-Cat-Setup-x64.exe
```

```sh
shasum -a 256 -c SHA256SUMS.txt
```

## Windows · EXE

GitHub’ın geçici Windows makinesi taşınabilir uygulamayı açar, kurucuyu ayrı bir klasörde sessizce çalıştırır ve kurulu dosyanın SHA-256 değerini doğrular. Beklenen değer hesaplanırken taşınabilir dosyada yalnızca Tauri’nin üç baytlık NSIS tür işareti değiştirilir. Her iki uygulama penceresinin yanıt verdiğini kontrol eder. Windows 10 ve 11’de etkileşimli kurulum ayrıca denenmelidir.

The disposable Windows runner launches the portable app, runs the installer silently into a fresh folder, checks the installed executable against the portable file with only Tauri’s three-byte NSIS marker changed and checks that both windows respond. The interactive setup still needs a manual test on Windows 10 and 11.

## macOS · DMG

GitHub Actions, Universal uygulamayı Tauri ile derler. Ardından dmgbuild 1.6.7, ModByte Cat uygulaması ve `/Applications` bağlantısını aynı disk görüntüsüne yerleştirir. Finder ayarları `src-tauri/dmg/settings.py`, çift çözünürlüklü arka plan `src-tauri/dmg/ModByte.tiff` dosyasındadır. `python3 tests/dmg_layout.py` ile yerleşimi çevrimdışı denetleyebilirsin.

GitHub Actions builds the universal app with Tauri, then packages it with dmgbuild 1.6.7. The 680 × 420 pt window uses a TIFF with 1× and 2× representations. The workflow verifies the disk image, mounts it read-only, checks both icon positions, the background, the Applications link and the app signature, then detaches it. Open the finished DMG in Finder to check the actual appearance and drag the app to Applications.

## Kaynaklar / References

- [Tauri CLI](https://v2.tauri.app/reference/cli/) · [Windows installer](https://v2.tauri.app/distribute/windows-installer/) · [macOS signing](https://v2.tauri.app/distribute/sign/macos/)
- [Apple Support](https://support.apple.com/en-us/102445) · [Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/publish-first-app)

© ModByte. Font licenses are in ui/marka/fontlar.

## Ağ davranışı / Network behavior

Uygulama yalnızca özel, bağlantı yerel ve geri döngü IPv4 adreslerine izin verir. DNS sorgusu, tarama ve bağlantı testi yapmaz. Kullanıcı gönderimi başlatınca tek TCP bağlantısı üzerinden yalnız dosya baytları yazılır. Bağlantı için süre sınırı 5 saniyedir. Yazma 15 saniye ilerlemezse aktarım durur. Yazma kapandığında hazır olan yanıtın ilk satırı en fazla 2 saniye ve yaklaşık 4 KiB ile sınırlıdır. Geç yanıtlar görünmeyebilir. Yol içerebilecek satırlar gizlenir.

Only private, link-local and loopback IPv4 addresses are accepted. The app performs no DNS lookups, scans or connection probes. A user-initiated transfer writes just the file bytes over one TCP connection. The connection deadline is 5 seconds. Transfers stop after 15 seconds without write progress. If a reply is ready when the write side closes, the app reads up to the first newline, about 4 KiB or 2 seconds. Late replies may be missed. Lines that could contain file paths are hidden.
