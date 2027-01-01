<a name="top"></a>
<p align="center">
  <img src="docs/assets/modbyte-cat.svg" width="100%" alt="ModByte Cat · Windows 10/11 x64 · macOS 13+ · PS5 &amp; PS4">
</p>
<p align="center">
  <strong><a href="#turkce">Türkçe</a>　·　<a href="#english">English</a></strong>　 ·　 <a href="docs/BUILD.md">Derleme / Build</a>　 ·　 <a href="TESTLER.md">Testler / Tests</a>
</p>
<p align="center">
  Bilgisayarından kendi konsoluna yerel ağ üzerinden tek dosya gönder.<br>
  Send a file from your computer to your own console over your local network.
</p>

<p align="center">
  <img src="docs/assets/interface.png" width="100%" alt="Türkçe PS5 ekranı gönderime hazır. English PS4 preview shows a transfer at 64%.">
  <br><sub>Arayüz önizlemesi · Interface preview</sub>
</p>

<a name="turkce"></a>

## Türkçe

**[Windows ve macOS için indir](https://github.com/M0dByte/ModByte-Cat/releases/latest)** · [Derleme geçmişi](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml)

[Test raporunu incele](TESTLER.md) veya [derleme adımlarına geç](docs/BUILD.md).

ModByte Cat yalnızca seçtiğin dosyayı kendi konsoluna gönderir. Uygulama jailbreak yapmaz, içinde payload ya da oyun yoktur. Sony ile bağlantısı yoktur.

### İlk açılış

İşletim sistemine uygun dosyayı seç. Önce dosyanın SHA-256 değerini güvenilir derlemenin `SHA256SUMS.txt` kaydıyla karşılaştır. Değerler farklıysa, sistem zararlı yazılım tespit ederse veya kurum politikası uygulamayı engellerse dur. Sistem korumasını açık tut.

<details>
<summary><strong>Windows 10 / 11 · x64</strong> — Taşınabilir uygulama ve kurulum</summary>

1. WebView2 yüklüyse `ModByte-Cat-Windows-x64.exe` dosyasını doğrudan açabilirsin.
2. Kurulum için `ModByte-Cat-Setup-x64.exe` dosyasını çalıştır. Kurucu, WebView2 eksikse Microsoft’tan indirir. Bu adım internet bağlantısı gerektirebilir.
3. Windows dosyaları imzasızdır. SmartScreen yalnızca uygulamayı tanımadığını bildiriyorsa **Ek bilgi** bölümünde dosya adını kontrol et. Kaynağı doğruladıysan ve seçenek görünüyorsa **Yine de çalıştır** düğmesini kullan.

</details>

<details>
<summary><strong>macOS 13+ · Apple Silicon ve Intel</strong> — Kurulum ve yerel ağ izni</summary>

1. `ModByte-Cat-macOS-universal.dmg` dosyasını aç. Soldaki **ModByte Cat** simgesini sağdaki **Uygulamalar** klasörüne sürükleyip bırak. Kopyalama bitince disk görüntüsünü çıkar ve ModByte Cat’i Uygulamalar’dan aç.
2. Uygulama geçici bir imza taşır (ad hoc). Apple noter onayı yoktur. Geliştirici doğrulanamadı uyarısı alırsan ve kaynağı doğruladıysan **Sistem Ayarları → Gizlilik ve Güvenlik** bölümünde ModByte Cat için **Yine de Aç** seçeneğini kullanabilirsin.
3. macOS 15 veya sonrasında ilk gönderimde yerel ağ izni istenebilir. Gerekirse **Gizlilik ve Güvenlik → Yerel Ağ** bölümünde ModByte Cat’e izin verip gönderimi yeniden başlat.

</details>

### İlk dosyanı gönder

Bilgisayarını ve konsolunu aynı güvenilir ağa bağla. Konsolundaki alıcının hazır olduğundan emin ol. Aktarım şifrelenmez ve alıcının kimliği doğrulanmaz.

1. **Konsolu seç.** Uygulama portu doldurur. Alıcı farklı bir port kullanıyorsa değeri değiştir.
2. **IP adresini gir.** Adresi bulmak için **Nereden bulurum?** düğmesine bas. Yer imiyle en fazla beş konsol kaydedebilirsin.
3. **Dosyayı bırak.** Güvendiğin bir `.elf` veya `.bin` dosyasını pencereye sürükle ya da **dosya seç** bağlantısını kullan. Boş dosyalar kabul edilmez.
4. **GÖNDER** düğmesine bas. İlerlemeyi yüzde olarak izle. **İPTAL** kalan aktarımı durdurur. Gönderilmiş baytlar geri alınamaz.

| Konsol | Varsayılan port | IP adresinin yeri |
| --- | --- | --- |
| PS5 | `9021` | Ayarlar → Sistem → Konsol Bilgileri |
| PS4 | `9090` | Ayarlar → Ağ → Bağlantı Durumunu Görüntüle |
| Diğer | `9020` | Cihazın etkin bağlantı ayarları |

**Gönderildi** mesajı, bilgisayarın dosyayı TCP bağlantısına yazdığını gösterir. Dosyanın kaydedildiğini veya çalıştığını konsol ekranından kontrol et.

<details>
<summary><strong>Yayın modu ve gizlilik</strong></summary>

- Ekran kaydına başlamadan önce **Yayın modu** seçeneğini aç. IP adresi, konsol adları ve alıcının yanıtı gizlenir. Dosya adını ve işletim sisteminin dosya seçme penceresini ayrıca kontrol et.
- Dil, yayın modu, son denenen adres ve kayıtlı konsollar yerel ayar klasöründe `settings.json` içinde düz metin olarak saklanır. Bu dosyayı paylaşma.
- Uygulama günlük tutmaz, kullanım istatistiği göndermez ve güncelleme aramaz. Yazı tipleri pakettedir. Kanal bağlantıları yalnız tıkladığında tarayıcıda açılır.

</details>

<details>
<summary><strong>Bağlantı veya dosya hatası alırsam ne yapmalıyım?</strong></summary>

- **Bağlantı reddedildi** uyarısında alıcının hazır olduğunu ve portun eşleştiğini kontrol et. Zaman aşımında IP adresine ve iki cihazın aynı ağda olduğuna bak. Uygulama otomatik olarak yeniden denemez.
- **ELF uyarısı** görürsen dosyanın kaynağını kontrol et. Geçerli bir başlık tek başına dosyanın güvenli olduğunu göstermez.
- **Kesinti** olursa gönderilen bayt sayısını kontrol et. Alıcıyı yeniden hazırladıktan sonra tekrar **GÖNDER** düğmesine bas. Bekleyen bağlantıyı iptal etmek 5 saniyeye kadar sürebilir.

</details>

### Lisans ve marka

ModByte Cat’in kaynak kodu [MIT Lisansı](LICENSE) ile yayımlanır. Telif hakkı © 2027 ModByte.

**“ModByte” adı ve ModByte logoları MIT Lisansı kapsamı dışındadır.** Bu lisans, adı veya logoları kullanma izni vermez.

[Onest](ui/marka/fontlar/LICENSE-Onest.txt) ve [Unbounded](ui/marka/fontlar/LICENSE-Unbounded.txt) yazı tipleri kendi SIL Open Font License 1.1 koşullarına tabidir.

[Başa dön](#top) · [English](#english)

<a name="english"></a>

## English

**[Download for Windows and macOS](https://github.com/M0dByte/ModByte-Cat/releases/latest)** · [Build history](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml)

[Review the test results](TESTLER.md#english) or [build from source](docs/BUILD.md).

ModByte Cat sends only the file you select to your own console. It does not jailbreak consoles and includes no payloads or games. It is independent of Sony.

### First launch

Choose the file for your operating system. Compare its SHA-256 digest with `SHA256SUMS.txt` from a trusted build. Stop if the values differ, your system detects malware, or your organization blocks the app. Keep system protections enabled.

<details>
<summary><strong>Windows 10 / 11 · x64</strong> — Portable app and installer</summary>

1. If you have WebView2, open `ModByte-Cat-Windows-x64.exe` to run the portable app.
2. For a full installation, run `ModByte-Cat-Setup-x64.exe`. The installer downloads WebView2 from Microsoft if needed, which may require internet access.
3. The Windows files are unsigned. If SmartScreen only reports an unrecognized app, select **More info** and check the filename. If you verified the source, choose **Run anyway** when available.

</details>

<details>
<summary><strong>macOS 13+ · Apple Silicon and Intel</strong> — Installation and local network access</summary>

1. Open `ModByte-Cat-macOS-universal.dmg`. Drag the **ModByte Cat** icon on the left to the **Applications** folder on the right. Wait for the copy to finish, eject the disk image and open ModByte Cat from Applications.
2. The app has an ad hoc signature and lacks Apple notarization. If macOS cannot verify the developer and you have verified the source, open **System Settings → Privacy & Security** and choose **Open Anyway** for ModByte Cat if available.
3. On macOS 15 or later, you may see a local network prompt on the first transfer. If needed, enable ModByte Cat under **Privacy & Security → Local Network** and start the transfer again.

</details>

### Send your first file

Connect your computer and console to the same trusted network. Make sure the receiver on your console is ready. The transfer runs without encryption or receiver authentication.

1. **Choose a console.** The app fills in the default port. Change it if your receiver uses another port.
2. **Enter the IP address.** Select **Where do I find it?** for help. Use the bookmark to save up to five consoles.
3. **Drop a file.** Drag a single trusted `.elf` or `.bin` file into the window or select **choose a file**. Empty files are rejected.
4. **Press SEND** and follow the progress indicator. **CANCEL** stops further writes. Bytes already sent cannot be recalled.

| Console | Default port | Where to find the IP address |
| --- | --- | --- |
| PS5 | `9021` | Settings → System → Console Information |
| PS4 | `9090` | Settings → Network → View Connection Status |
| Other | `9020` | Active connection in the device’s network settings |

**Sent** confirms that your computer wrote the file to the TCP connection. Check the console screen to see whether the receiver saved or ran it.

<details>
<summary><strong>Stream mode and privacy</strong></summary>

- Turn on **Stream mode** before recording to hide the IP address, saved console names and receiver replies. Check the filename and the system file picker for personal details.
- Language, stream mode, the last attempted address and saved consoles stay in plain text in `settings.json` in the local app configuration folder. Keep this file private.
- The app keeps no logs, sends no analytics and makes no update checks. Fonts are bundled. Channel links open in your browser only when you select them.

</details>

<details>
<summary><strong>What should I do if a transfer fails?</strong></summary>

- **Connection refused** means you should check that the receiver is ready and the ports match. For a timeout, check the IP address and confirm that both devices are on the same network. Retries are manual.
- **ELF warning** means you should verify the source of the file. A valid header alone cannot establish that a file is safe.
- **Interrupted transfer** shows the number of bytes sent. Prepare the receiver again, then press **SEND**. Cancelling a pending connection may take up to five seconds.

</details>

### License and branding

ModByte Cat’s source code is available under the [MIT License](LICENSE). Copyright © 2027 ModByte.

**The “ModByte” name and ModByte logos are excluded from the MIT License.** This license grants no permission to use the name or logos.

The [Onest](ui/marka/fontlar/LICENSE-Onest.txt) and [Unbounded](ui/marka/fontlar/LICENSE-Unbounded.txt) fonts retain their respective SIL Open Font License 1.1 terms.

[Back to top](#top) · [Türkçe](#turkce)

---

<p align="center">
  <strong>ModByte</strong>　 ·　 <a href="https://www.youtube.com/@modbayt">YouTube</a>　 ·　 <a href="https://t.me/modbytelab">Telegram</a>　 ·　 <a href="https://x.com/modbayt">X</a>
</p>
