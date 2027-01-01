<a name="top"></a>
<p align="center">
  <img src="docs/assets/modbyte-cat.svg" width="100%" alt="ModByte Cat · Windows 10/11 x64 · macOS 13+ · PS5 &amp; PS4">
</p>

<p align="center">
  <strong>Yerel ağ üzerinden kendi konsoluna bir dosya gönder.</strong><br>
  Send a file to your own console over your local network.
</p>

<p align="center">
  <a href="https://github.com/M0dByte/ModByte-Cat/releases/latest/download/ModByte-Cat-Setup-x64.exe"><img width="32%" src="docs/assets/download-setup.png" alt="Windows x64 kurucusunu indir / Download Windows installer"></a>
  <a href="https://github.com/M0dByte/ModByte-Cat/releases/latest/download/ModByte-Cat-Windows-x64.exe"><img width="32%" src="docs/assets/download-portable.png" alt="Windows x64 taşınabilir sürümü indir / Download portable EXE"></a>
  <a href="https://github.com/M0dByte/ModByte-Cat/releases/latest/download/ModByte-Cat-macOS-universal.dmg"><img width="32%" src="docs/assets/download-dmg.png" alt="macOS Universal DMG indir / Download for Apple silicon and Intel"></a>
</p>
<p align="center">
  <a href="https://github.com/M0dByte/ModByte-Cat/releases/latest">Son sürüm / Latest release</a>　·　<a href="https://github.com/M0dByte/ModByte-Cat/releases/latest/download/SHA256SUMS.txt">SHA-256</a>　·　<a href="TESTLER.md">Testler / Tests</a>　·　<a href="docs/BUILD.md">Derleme / Build</a>
</p>

<p align="center">
  <strong><a href="#turkce">Türkçe kılavuz</a>　·　<a href="#english">English guide</a></strong>
</p>

| Platform | Kurulum / Installation | Kullanım / Walkthrough |
| :--- | :--- | :--- |
| **Windows** | [Kurulum sihirbazı / Setup wizard](#win-install) | [Dosya gönderme / Send a file](#win-demo) |
| **macOS** | [Sürükle ve bırak / Drag to install](#mac-install) | [Kayıtlı konsollar / Saved consoles](#mac-demo) |

<sub>GIF’ler örnek verilerle hazırlanmış anlatımlardır. / The GIFs are illustrated guides using sample data.</sub>

<a name="win-install"></a>

## Windows · Kurulum sihirbazı / Setup wizard

**ModByte-Cat-Setup-x64.exe** dosyasını aç. Dilini ve kurulum klasörünü seç. **Kur** düğmesine tıkla. Kurulum tamamlandığında uygulamayı çalıştırma seçeneğini işaretli bırakıp **Bitir**’e tıkla.<br>
Open **ModByte-Cat-Setup-x64.exe**. Choose your language and installation folder, then click **Install**. Leave the launch option checked and click **Finish**.

[![Windows’ta dil ve klasör seçimi, kurulum ve ilk açılış. Choosing a language and folder, installing and opening ModByte Cat on Windows.](docs/assets/windows-install.gif)](docs/assets/windows-install.gif)

<a name="win-demo"></a>

## Windows · Dosya gönderme / Send a file

Konsolu seç, IP adresini gir ve dosyanı pencereye bırak. Port otomatik olarak doldurulur.<br>
Choose your console, enter its IP address and drop your file into the window. The app fills in the port.

[![Windows’ta PS4 seçimi, IP girişi, dosyayı bırakma ve aktarım yüzdesi. Windows walkthrough with a sample file.](docs/assets/windows.gif)](docs/assets/windows.gif)

<a name="mac-install"></a>

## macOS · Sürükle ve bırak / Drag to install

DMG’yi açıp **ModByte Cat** simgesini **Uygulamalar** klasörüne sürükle. Kopyalama bittikten sonra disk görüntüsünü çıkar.<br>
Open the DMG and drag **ModByte Cat** into **Applications**. Eject the disk image once the copy finishes.

[![DMG dosyasının açılması, simgenin Uygulamalar klasörüne sürüklenmesi ve uygulamanın açılması. Illustrated macOS installation.](docs/assets/macos-install.gif)](docs/assets/macos-install.gif)

<a name="mac-demo"></a>

## macOS · Kayıtlı konsollar / Saved consoles

Kayıtlı bir konsol seç. Yayın modunu açarak IP adresini ve kayıtlı adları ekranda gizleyebilirsin.<br>
Choose a saved console. Turn on stream mode to hide IP addresses and saved names on screen.

[![macOS’ta kayıtlı PS5 seçimi, yayın modu ve aktarım. Selecting a saved PS5, masking the address and sending a file.](docs/assets/macos.gif)](docs/assets/macos.gif)

[v1.0.1 test sonuçları / Test results](https://github.com/M0dByte/ModByte-Cat/releases/tag/v1.0.1) · [Windows Portable](https://github.com/M0dByte/ModByte-Cat/actions/runs/53167017738)

<details>
<summary><strong>Hareketsiz arayüz önizlemesi / Static interface preview</strong></summary>

![Türkçe ve İngilizce arayüz / Turkish and English interface](docs/assets/interface.png)

</details>

---

<a name="turkce"></a>

## Türkçe

**[Windows ve macOS için indir](https://github.com/M0dByte/ModByte-Cat/releases/latest)** · [Derleme geçmişi](https://github.com/M0dByte/ModByte-Cat/actions/workflows/packages.yml)

[Windows kurulumu](#win-install) · [Windows kullanımı](#win-demo) · [macOS kurulumu](#mac-install) · [macOS kullanımı](#mac-demo)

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

1. `ModByte-Cat-macOS-universal.dmg` dosyasını aç. Soldaki **ModByte Cat** simgesini sağdaki **Uygulamalar** klasörüne sürükleyip bırak. Sürükleyemezsen simgeyi seçip **⌘C** ile kopyala, **Uygulamalar** klasörünü aç ve **⌘V** ile yapıştır. Kopyalama bitince disk görüntüsünü çıkar ve ModByte Cat’i Uygulamalar’dan aç.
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

[Install on Windows](#win-install) · [Windows walkthrough](#win-demo) · [Install on Mac](#mac-install) · [macOS walkthrough](#mac-demo)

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

1. Open `ModByte-Cat-macOS-universal.dmg`. Drag the **ModByte Cat** icon on the left to the **Applications** folder on the right. You can also select the icon, press **⌘C**, open **Applications** and press **⌘V**. Wait for the copy to finish, eject the disk image and open ModByte Cat from Applications.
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
