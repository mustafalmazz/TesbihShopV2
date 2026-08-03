# Görsel yerleşimi — hangi dosya nereye

Sitede **hiç görsel üretilmedi**. Her görsel alanı boş bir yuva olarak duruyor;
yuvanın içinde beklenen dosya adı yazılı.

## Nasıl çalışıyor

Dosyayı doğru klasöre doğru adla bırakın, **başka hiçbir şey yapmayın**.
Sunucu dosyayı bulur ve yuvanın yerine `<img>` koyar. Kod değişikliği,
yeniden derleme ve yeniden başlatma gerekmez — sayfayı yenilemek yeterli.

**Uzantı fark etmez.** Şu sırayla aranır, bulunan ilki kullanılır:

```
.webp → .avif → .jpg → .jpeg → .png → .svg
```

Yani `kehribar-01.png` de olur, `kehribar-01.webp` de. İkisi birden varsa
`.webp` kullanılır. Dosya adında uzantı dışında hiçbir şey değişmemeli.

---

## 1. Hero slider — `wwwroot/img/hero/`

Ana sayfanın en üstündeki 3 görselli slider. **En kritik üç görsel bunlar.**

| Dosya | Konu | Önerilen ölçü | Oran |
|---|---|---|---|
| `hero-01` | Sıkma kehribar tesbih, tezgâh üstünde | 2400×1350 | mobil 4:3 → masaüstü 21:9 kırpılır |
| `hero-02` | Kalem işi / gümüş kakmalı oltu taşı tesbih | 2400×1350 | aynı |
| `hero-03` | Sedef daneli tesbih, yüzeyde renk dönüşü | 2400×1350 | aynı |

**Önemli:** Masaüstünde metin paneli görselin **sol tarafında** duruyor
(genişliğin ~%46'sı, yarı saydam beyaz zemin). Görselin ilgi çekici kısmı
**sağ tarafta** olsun. Sol %45'te yoğun detay olmasın.

Ayrıca masaüstünde 21:9'a kırpıldığı için üst ve alt kenarlardan pay gider —
konuyu dikey ortada tutun.

---

## 2. Malzeme koleksiyon kartları — `wwwroot/img/collections/`

Ana sayfadaki "Dört ana malzeme" bölümü. Kare kırpılır.

| Dosya | Konu | Önerilen ölçü |
|---|---|---|
| `kehribar` | Kehribar daneler | 1000×1000 |
| `oltutasi` | Oltu taşı daneler | 1000×1000 |
| `kuka` | Kuka daneler | 1000×1000 |
| `sedef` | Sedef daneler | 1000×1000 |

---

## 3. Ürün görselleri — `wwwroot/img/products/`

18 ürün × 2 görsel = **36 dosya**. Kare kırpılır (1:1).

- **Ana görsel** (`ad`): tüm diziyi gösterir — kartta ve galeride ilk sırada.
- **İkinci görsel** (`ad-b`): dane yakın çekimi — kartta hover'da geçilen görsel,
  galeride ikinci kare. Detay sayfasında masaüstünde lens büyüteci bu görselde de çalışır.

| Ürün | Ana | İkinci |
|---|---|---|
| Sıkma Kehribar 33'lük — Bal Damla | `kehribar-01` | `kehribar-01-b` |
| Damla Kehribar 99'luk — Gün Işığı | `kehribar-02` | `kehribar-02-b` |
| Sıkma Kehribar 33'lük — Kırmızı Şerbet | `kehribar-03` | `kehribar-03-b` |
| Faturan Kehribar 33'lük — Sisli Bal | `kehribar-04` | `kehribar-04-b` |
| Oltu Taşı 33'lük — Kalem İşi | `oltu-01` | `oltu-01-b` |
| Oltu Taşı 99'luk — Gümüş Kakma | `oltu-02` | `oltu-02-b` |
| Oltu Taşı 33'lük — Mat Yüzey | `oltu-03` | `oltu-03-b` |
| Oltu Taşı 33'lük — Usta İmzalı Kesme | `oltu-04` | `oltu-04-b` |
| Kuka 33'lük — Yağlı Dane | `kuka-01` | `kuka-01-b` |
| Kuka 99'luk — Sabah Zikri | `kuka-02` | `kuka-02-b` |
| Kuka 33'lük — Damarlı Kabuk | `kuka-03` | `kuka-03-b` |
| Sedef 33'lük — Beyaz Su | `sedef-01` | `sedef-01-b` |
| Sedef 99'luk — Ay Işığı | `sedef-02` | `sedef-02-b` |
| Sedef 33'lük — Siyah Sedef | `sedef-03` | `sedef-03-b` |
| Gümüş 33'lük — Dövme Dane | `gumus-01` | `gumus-01-b` |
| Gümüş 33'lük — Telkâri İmame | `gumus-02` | `gumus-02-b` |
| Zeytin Ağacı 33'lük — Ege Kökü | `zeytin-01` | `zeytin-01-b` |
| Zeytin Ağacı 99'luk — Budaklı Dal | `zeytin-02` | `zeytin-02-b` |

Önerilen ölçü: **1400×1400**. Site açık temalı, zemin `#FAF7F2`; görsellerin
zemini de açık olursa (beyaz/kirli beyaz stüdyo) sayfa bütünlüklü görünür.

Bir ürünün ikinci görselini vermezseniz kart hover'ında geçiş olmaz, o kadar —
site çalışmaya devam eder.

---

## 4. Atölye görselleri — `wwwroot/img/workshop/`

| Dosya | Konu | Önerilen ölçü | Oran |
|---|---|---|---|
| `tezgah` | Atölye tezgâhı, geniş çekim | 2400×1050 | 16:7 |
| `asama-1-secim` | Ham blok seçimi, kumpas | 1200×900 | 4:3 |
| `asama-2-torna` | Tornada dane çevirme | 1200×900 | 4:3 |
| `asama-3-cila` | Zımpara ve cila | 1200×900 | 4:3 |
| `asama-4-dizim` | Dizim, imame, püskül | 1200×900 | 4:3 |

`tezgah` hem ana sayfadaki atölye şeridinde hem de Atölye sayfasının üstünde
kullanılıyor. Masaüstünde üzerine soldan beyaz bir degrade biniyor ve metin
sol tarafta duruyor — konuyu yine **sağda** tutun.

---

## 5. Marka görselleri (opsiyonel)

Bunlar fotoğraf değil, arayüz grafiği; şu an elle çizilmiş hâlde duruyorlar.
İsterseniz değiştirin:

| Dosya | Ne işe yarıyor |
|---|---|
| `wwwroot/img/favicon.svg` | Tarayıcı sekmesi ikonu |
| `wwwroot/img/og-default.svg` | WhatsApp/Twitter paylaşım kartı. **Bunu 1200×630 JPG veya PNG yapın** — çoğu platform SVG önizlemez. Değiştirirseniz `Views/Shared/_Layout.cshtml` içindeki `ogImage` yolunu da güncelleyin. |
| `wwwroot/favicon.ico` | Proje şablonundan kalan varsayılan |

İletişim sayfasındaki harita ve ana sayfadaki dane/madeni para karşılaştırıcısı
fotoğraf değil, ölçekli şematik çizim — onlara dokunmayın.

---

## Toplam

| Klasör | Dosya sayısı |
|---|---|
| `hero/` | 3 |
| `collections/` | 4 |
| `products/` | 36 |
| `workshop/` | 5 |
| **Toplam** | **48** |

En az 12 tanesiyle (3 hero + 4 koleksiyon + 5 atölye) site sunulabilir hâle
gelir; ürün görselleri sonra tek tek eklenebilir.
