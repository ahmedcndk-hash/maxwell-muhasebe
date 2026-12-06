# MaxWell Ön Muhasebe

MAXWELL TECH için Türkçe / İngilizce ön muhasebe, fatura ve proforma sistemi.

- **Windows:** her `main` güncellemesinde kurulum dosyası otomatik oluşur → *Releases* sayfasındaki `MaxWell-OnMuhasebe-Kurulum.exe`
- **Android:** aynı anda APK derlenir → *Releases* sayfasındaki `MaxWell-OnMuhasebe.apk`
- **Web:** aynı uygulama GitHub Pages üzerinden yayınlanır (Mac ve diğer bilgisayarlar için)
- **Veriler:** Firebase (Authentication + Firestore); tüm cihazlarda ortak ve anlık
- Kullanıcı adı / şifre ile giriş, “Beni hatırla”, 90 günde bir zorunlu şifre değişikliği, bölüm bazında görme / düzenleme yetkileri

Yenilikler: teknik servis raporu (imza ve fotoğraflı) · TCMB kurları otomatik · Aydınlık / Karanlık / Otomatik tema · e-Fatura PDF / XML’den otomatik alış faturası · fiş fotoğrafından otomatik harcama ve aylık resimli PDF döküm · ödeme, çek, maaş ve sürüm bildirimleri · Windows'ta otomatik güncelleme, zorunlu güncelleme.

Bölümler: Güncel Durum · Satışlar (cariler, teklif, sipariş, fatura, tahsilat raporu) · Giderler (tedarikçiler, alış faturaları, harcamalar, çalışanlar) · Nakit (kasa, banka, POS, çek-senet) · Stok (ürünler, hareketler, depolar, irsaliyeler) · Raporlar (KDV, kâr/zarar, cari ekstre) · Ayarlar.

GİB'e e-Fatura / e-Arşiv / e-İrsaliye gönderimi ve banka entegrasyonu bu uygulamada yoktur; belgeler özel entegratör portalından gönderilir, ETTN uygulamaya kaydedilir.

Kurulum adımları için `KURULUM-REHBERI.html` dosyasına bakın.

| Dosya | Ne işe yarar |
|---|---|
| `app/src/main/assets/www/` | Uygulamanın kendisi (HTML/JS) — telefon, masaüstü ve web aynı dosyaları kullanır |
| `app/src/main/assets/www/config.js` | Firebase bağlantı ayarı (`config.ornek.js`'den oluşturulur) |
| `desktop/` | Windows masaüstü programı (Electron) |
| `firestore.rules` | Firebase güvenlik kuralları (yetkiler sunucuda da uygulanır) |
| `.github/workflows/build.yml` | APK, Windows kurulum dosyası ve web sürümünü oluşturan iş akışı |
| `scripts/fetch-libs.sh` | Firebase ve PDF kütüphanelerini uygulamanın içine indirir |
| `signing/` | APK imza anahtarı (güncellemelerin eski sürümün üzerine kurulabilmesi için) |

Masaüstü programını kendi bilgisayarınızda denemek için: `cd desktop && npm install && npm start`
