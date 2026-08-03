# TesbihDemo — teslim notları

Kapalıçarşı, Kalpakçılar Caddesi. 1968'den beri tesbih işleyen aile atölyesi.
Açık temalı. .NET 8 MVC · Razor Views · vanilla CSS · vanilla JS. Bootstrap, jQuery ve
CSS framework kullanılmıyor; proje ile gelen `wwwroot/lib` klasörü kaldırıldı.

Çalıştırmak için:

```bash
dotnet run --urls http://localhost:5079
```

---

## 1. Sayfalar ve rotalar

| Rota | Controller / Action | İçerik |
|---|---|---|
| `/` | `Home/Index` | 3 görselli hero slider (İncele butonlu), giriş şeridi, malzeme koleksiyonları, tek parça vitrini, atölye şeridi, dane boyutu karşılaştırıcı, güven bandı, WhatsApp bandı, müşteri yorumları |
| `/koleksiyon` | `Products/Index` | 18 ürün, anlık filtre (malzeme · dane sayısı · dane çapı · fiyat · imame), sıralama, kaldırılabilir çipler, boş durum |
| `/koleksiyon?malzeme=Kehribar` | aynı | Adres çubuğundan ön seçili filtre |
| `/urun/{slug}` | `Products/Detail` | Galeri (görsele tıklayınca tam ekran büyüteç), 6'lı ölçü ızgarası, Hemen al + Sepete ekle, katlanır bölümler, benzer parçalar, mobil sabit alt bar |
| `/rehber` | `Guide/Index` | 4 soruluk mini akış → 3 ürün önerisi |
| `/atolye` | `Home/About` | Usta hikâyesi, 4 üretim aşaması, ustalar |
| `/iletisim` | `Home/Contact` | Form + şematik harita + telefon/WhatsApp |
| `/favoriler` | `Home/Favorites` | localStorage'daki favoriler |
| `/odeme` | `Checkout/Index` | 3 adım: Bilgiler → Teslimat → Özet |
| `/odeme/onay` | `Checkout/Confirmation` | Sahte onay: sipariş no (mono), teslimat tahmini, WhatsApp takip |
| 404 | `Home/NotFoundPage` | Kendi tonunda hata sayfası |
| 500 | `Shared/Error` | Üretimde `/hata` |

Sepet ve arama ayrı sayfa değil: her sayfada açılan çekmece ve tam ekran katman.

---

## 2. Görseller

Sitede hiç görsel üretilmedi; her görsel alanı boş yuva olarak duruyor ve
yuvanın içinde beklenen dosya adı yazılı. Dosyayı klasöre bırakmak yeterli —
kod değişmiyor, uzantı fark etmiyor (.webp/.avif/.jpg/.jpeg/.png/.svg).

Tam liste, ölçüler ve kompozisyon notları: **[GORSELLER.md](GORSELLER.md)**

Kısaca: 3 hero + 4 koleksiyon + 36 ürün + 5 atölye = 48 dosya.
## 3. Tam sürüme geçerken eklenecekler

**Ödeme entegrasyonu.** Şu an `/odeme` tamamen tarayıcıda çalışıyor, hiçbir şey sunucuya
gitmiyor. Gerçek ödeme için: iyzico ya da PayTR sanal POS, sunucu tarafında sipariş kaydı,
3D Secure yönlendirmesi ve dönüş sayfası, sipariş e-postası. Kart bilgisi hiçbir zaman
kendi formunuzda toplanmamalı — sağlayıcının iframe/hosted sayfası kullanılmalı.
`Checkout/Confirmation` sayfası hazır; yalnızca veriyi `localStorage` yerine sunucudan alacak.

**Gerçek stok.** `ProductRepository` bellekte sabit liste; sipariş stoktan düşmüyor.
EF Core + SQL Server/PostgreSQL, `Product` tablosu, sepete eklerken stok kontrolü,
eşzamanlı sipariş için satır kilidi. "Tek parça" ürünlerde bu kritik.

**Admin panel.** Ürün ekleme/düzenleme, fotoğraf yükleme (kırpma dahil), stok ve fiyat
güncelleme, sipariş listesi, kargo takip numarası girme. Kimlik doğrulama için
ASP.NET Core Identity yeterli.

**Diğerleri:**

- Arama şu an tarayıcıda, 18 üründe sorunsuz. Ürün sayısı 200'ü geçerse sunucu tarafına taşınmalı.
- Favoriler ve sepet cihaza bağlı; üyelik gelirse hesaba bağlanmalı.
- KVKK aydınlatma metni, mesafeli satış sözleşmesi, iade formu, çerez bildirimi.
- `sitemap.xml`, `robots.txt`, ürün sayfalarına `Product` JSON-LD.
- İletişim formu şu an gönderim yapmıyor; SMTP ya da bir form servisi bağlanmalı.
- Fontlar Google Fonts'tan yükleniyor; KVKK/hız için `wwwroot/fonts` altına alınabilir
  (`latin-ext` subset'i şart, Türkçe karakterler oradan geliyor).

---

## 4. Bilinmesi gerekenler

- **Koyu tema yok.** Tasarım tek temalı: açık, kirli beyaz zemin (`#FAF7F2`).
- **Renk token'ları** `wwwroot/css/tokens.css` içinde sekiz değişken. Yeni renk eklemek
  yerine bunlardan türetin.
- **JetBrains Mono yalnızca ölçü verisinde** kullanılıyor (dane çapı, ağırlık, SKU, sipariş no,
  ölçüler). Her yere yaymayın, "usta ölçüsü" hissi bundan geliyor.
- **Hero slider** 3 slaytlı, her slaytta "İncele" butonu var. Otomatik geçiş 6 sn; fare üstündeyken, odak içerideyken ve `prefers-reduced-motion` altında durur.
- `prefers-reduced-motion` altında tüm animasyonlar ve slider otomatik geçişi kapalı; oklar ve noktalar çalışmaya devam eder.
- **Ürün detayda büyüteç** ayrı ikonla değil, görselin kendisine tıklanarak açılır
  (`cursor: zoom-in`). İçeride tıklama yakınlaştırır, sürükleme gezdirir, tekerlek
  kademesiz büyütür, ok tuşları görseller arasında geçer.
- **"Hemen al"** sepete ekleyip doğrudan `/odeme`ye gider; adet ve gravür alanını da taşır.
- **Sayfa geçişleri** View Transitions API ile. Ürün kartındaki görsel ile detay
  sayfasındaki ilk galeri karesi aynı `view-transition-name` (`urun-{id}`) taşıdığı
  için tıklanınca görsel yeni sayfadaki yerine uçuyor. Desteklemeyen tarayıcı
  (şimdilik Firefox) normal gezinme yapar — kırılma yok.
- **Müşteri yorumları** `Services/ReviewRepository.cs` içinde 8 kayıt.
  Ana sayfada en yeni 4''ü, özet kutusunda ortalama ve yıldız dağılımı görünüyor.
  Yorumlar demo içeriğidir; kutuda bu belirtiliyor. Gerçek sürümde sipariş
  kaydıyla eşleşen yorum tablosuna bağlanmalı.
- `.claude/launch.json` yalnızca geliştirme sırasında önizleme için; yayına gerek yok.

### Görsel boyutları

Eklenen JPG''ler 360–820 KB arasında. Koleksiyon sayfası 36 ürün görseli
çağırıyor; hepsi yüklenirse ~15 MB eder. `loading="lazy"` ekranın altındakileri
erteliyor ama yine de ağır. Yayına çıkmadan önce görselleri sıkıştırmak
(kalite ~80 JPG ya da WebP''ye çevirmek) gerekir — dosya adları aynı kaldığı için
`.webp` koyarsanız kod değişmeden onlar kullanılır.
