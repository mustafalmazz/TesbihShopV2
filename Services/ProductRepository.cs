using TesbihShopV2.Models;

namespace TesbihShopV2.Services;

public interface IProductRepository
{
    IReadOnlyList<Product> All();
    Product? BySlug(string slug);
    Product? ById(int id);
    IReadOnlyList<Product> Related(Product product, int take = 4);
    IReadOnlyList<Product> Search(string term, int take = 8);
}

public class ProductRepository : IProductRepository
{
    /// <summary>
    /// Gorsel yollari UZANTISIZ tutulur. Dosya wwwroot'a birakildiginda
    /// MediaService uzantiyi kendisi bulur (.webp/.avif/.jpg/.jpeg/.png/.svg),
    /// bu yuzden format secimi icin kod degistirmek gerekmez.
    /// </summary>
    private static string[] Img(string baseName) => new[]
    {
        $"/img/products/{baseName}",
        $"/img/products/{baseName}-b"
    };

    private static readonly List<Product> Items = new()
    {
        // ---------------------------------------------------------- Kehribar
        new Product
        {
            Id = 1,
            Slug = "sikma-kehribar-33-bal-damla",
            Name = "Sıkma Kehribar 33'lük — Bal Damla",
            Material = Material.Kehribar,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 38, WeightGram = 26,
            ImameType = ImameType.Kesme, TasselType = TasselType.Kilaptan,
            Price = 4850m,
            Images = Img("kehribar-01"),
            MasterName = "Necmi Usta",
            IsNew = true,
            Stock = 4,
            Story = "Balmumu kıvamında damla kehribardan, elde tornalanmış. Işığa tutulduğunda içindeki akış çizgileri görünür. Dane araları elle zımparalanıp mumla parlatıldı.",
            CareNote = "Parfüm ve kolonyadan uzak tutun; alkol yüzeyi matlaştırır. Kuru bez yeterlidir."
        },
        new Product
        {
            Id = 2,
            Slug = "damla-kehribar-99-gun-isigi",
            Name = "Damla Kehribar 99'luk — Gün Işığı",
            Material = Material.Kehribar,
            BeadCount = 99, BeadDiameterMm = 8, LengthCm = 86, WeightGram = 48,
            ImameType = ImameType.Kubbe, TasselType = TasselType.Ipek,
            Price = 12400m,
            Images = Img("kehribar-02"),
            MasterName = "Necmi Usta",
            Stock = 2,
            Story = "Doksan dokuz dane tek kütükten çıktı, bu yüzden renk geçişi baştan sona kesintisiz. Kubbe imamesi aynı kütüğün en koyu ucundan kesildi. Dizim ipek kılaptan iple yapıldı.",
            CareNote = "Uzun tesbihi asarak değil, kesesinde düz saklayın. İp gerginliği yılda bir kontrol edilmeli."
        },
        new Product
        {
            Id = 3,
            Slug = "sikma-kehribar-33-kirmizi-serbet",
            Name = "Sıkma Kehribar 33'lük — Kırmızı Şerbet",
            Material = Material.Kehribar,
            BeadCount = 33, BeadDiameterMm = 12, LengthCm = 45, WeightGram = 34,
            ImameType = ImameType.Sivri, TasselType = TasselType.Kilaptan,
            Price = 6900m, OldPrice = 8200m,
            Images = Img("kehribar-03"),
            MasterName = "Vedat Usta",
            Stock = 3,
            Story = "Isıtılıp preslenmiş kehribarın koyu şerbet tonu. On iki milimlik dane, iri el için rahat bir kavrama verir. Sivri imamesi tek parça, ekli değil.",
            CareNote = "Sıcak yüzeyde bırakmayın; 60 dereceden sonra kehribar yumuşar."
        },
        new Product
        {
            Id = 4,
            Slug = "faturan-kehribar-33-sisli-bal",
            Name = "Faturan Kehribar 33'lük — Sisli Bal",
            Material = Material.Kehribar,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 39, WeightGram = 28,
            ImameType = ImameType.Kesme, TasselType = TasselType.Kilaptan,
            Price = 9750m,
            Images = Img("kehribar-04"),
            MasterName = "Necmi Usta",
            IsOneOfAKind = true,
            Stock = 1,
            Story = "Elli yıllık faturan stoğundan kalan son blok. Dumanlı iç yapısı ısıtma sırasında oluştu, sonradan taklit edilemiyor. Sürtüldüğünde çam reçinesi kokar.",
            CareNote = "Kokusunu koruması için kadife kesede saklayın. Su ile temas ettirmeyin."
        },

        // -------------------------------------------------------- Oltu taşı
        new Product
        {
            Id = 5,
            Slug = "oltu-tasi-33-kalem-isi",
            Name = "Oltu Taşı 33'lük — Kalem İşi",
            Material = Material.OltuTasi,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 38, WeightGram = 19,
            ImameType = ImameType.Kesme, TasselType = TasselType.Zincir,
            Price = 3200m,
            Images = Img("oltu-01"),
            MasterName = "Selim Usta",
            IsNew = true,
            Stock = 6,
            Story = "Erzurum Oltu'dan gelen ham taş, tezgâhta tek tek kesildi. Her danenin üzerinde ince kalem işi yiv var; ışık yivlerde kırılınca taş siyahtan kurşuniye döner. İmame ucunda 925 ayar gümüş halka.",
            CareNote = "Oltu taşı yumuşaktır, sert yüzeye çarpmasın. Zeytinyağlı bezle yılda bir silin."
        },
        new Product
        {
            Id = 6,
            Slug = "oltu-tasi-99-gumus-kakma",
            Name = "Oltu Taşı 99'luk — Gümüş Kakma",
            Material = Material.OltuTasi,
            BeadCount = 99, BeadDiameterMm = 8, LengthCm = 84, WeightGram = 41,
            ImameType = ImameType.Telkari, TasselType = TasselType.Zincir,
            Price = 7400m,
            Images = Img("oltu-02"),
            MasterName = "Selim Usta",
            Stock = 2,
            Story = "Her onuncu danenin ekvatorunda gümüş tel kakma var; tel taşa oyulan kanala çekiçle gömüldü. Telkâri imame ayrı bir ustanın elinden çıktı. Dizim çelik özlü ipek iple yapıldı.",
            CareNote = "Gümüş kakmalar zamanla kararır; bu beklenen bir durum. Gümüş cilası kullanmayın, taşı çizer."
        },
        new Product
        {
            Id = 7,
            Slug = "oltu-tasi-33-mat-yuzey",
            Name = "Oltu Taşı 33'lük — Mat Yüzey",
            Material = Material.OltuTasi,
            BeadCount = 33, BeadDiameterMm = 8, LengthCm = 32, WeightGram = 14,
            ImameType = ImameType.Sade, TasselType = TasselType.Deri,
            Price = 1950m,
            Images = Img("oltu-03"),
            MasterName = "Bekir Usta",
            Stock = 9,
            Story = "Parlatılmadan bırakılmış, yalnızca ince zımpara görmüş daneler. Ele kadife gibi geliyor ve parmak izi tutmuyor. Günlük kullanım için en dayanıklı bitirişimiz.",
            CareNote = "Mat yüzey kullandıkça kendiliğinden hafif parlar. Cila sürmeyin."
        },
        new Product
        {
            Id = 8,
            Slug = "oltu-tasi-33-usta-imzali-kesme",
            Name = "Oltu Taşı 33'lük — Usta İmzalı Kesme",
            Material = Material.OltuTasi,
            BeadCount = 33, BeadDiameterMm = 12, LengthCm = 46, WeightGram = 27,
            ImameType = ImameType.Telkari, TasselType = TasselType.Zincir,
            Price = 24500m,
            Images = Img("oltu-04"),
            MasterName = "Necmi Usta",
            IsOneOfAKind = true,
            Stock = 1,
            Story = "Necmi Usta'nın kırk yıllık tezgâhından çıkan, yılda bir yaptığı imzalı seriden. Her dane on iki yüzlü kesildi ve yüzler el ile hizalandı; makineyle bu hiza tutmuyor. İmamenin içinde ustanın damgası var.",
            CareNote = "Sertifikasıyla birlikte saklayın. Yılda bir atölyede ücretsiz ip değişimi yapıyoruz."
        },

        // ------------------------------------------------------------- Kuka
        new Product
        {
            Id = 9,
            Slug = "kuka-33-yagli-dane",
            Name = "Kuka 33'lük — Yağlı Dane",
            Material = Material.Kuka,
            BeadCount = 33, BeadDiameterMm = 12, LengthCm = 45, WeightGram = 22,
            ImameType = ImameType.Kubbe, TasselType = TasselType.Deri,
            Price = 1450m,
            Images = Img("kuka-01"),
            MasterName = "Bekir Usta",
            Stock = 12,
            Story = "Sert hindistan cevizi kabuğunun en kalın yerinden çıkarıldı. Kullandıkça elin yağını alır, rengi koyulaşır ve yüzey aynalanır. İlk aylarda mat, birinci yılın sonunda parlak olur.",
            CareNote = "Ele ne kadar alınırsa o kadar güzelleşir. Yıkamayın, kuru bez yeterli."
        },
        new Product
        {
            Id = 10,
            Slug = "kuka-99-sabah-zikri",
            Name = "Kuka 99'luk — Sabah Zikri",
            Material = Material.Kuka,
            BeadCount = 99, BeadDiameterMm = 8, LengthCm = 82, WeightGram = 36,
            ImameType = ImameType.Sade, TasselType = TasselType.Ipek,
            Price = 2300m,
            Images = Img("kuka-02"),
            MasterName = "Bekir Usta",
            Stock = 8,
            Story = "Hafif olsun diye sekiz milimde tutuldu; doksan dokuz dane olmasına rağmen elde yük yapmıyor. Uzun süre çekilecek tesbihlerde ağırlık en çok bileği yorar, bu yüzden ince dane tercih ediliyor.",
            CareNote = "Nem alırsa gölgede kurutun, kalorifer üstüne koymayın — çatlar."
        },
        new Product
        {
            Id = 11,
            Slug = "kuka-33-damarli-kabuk",
            Name = "Kuka 33'lük — Damarlı Kabuk",
            Material = Material.Kuka,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 38, WeightGram = 17,
            ImameType = ImameType.Kesme, TasselType = TasselType.Deri,
            Price = 1150m,
            Images = Img("kuka-03"),
            MasterName = "Bekir Usta",
            Stock = 15,
            Story = "Kabuğun damarlı bölgesinden kesildiği için her dane farklı desenli. İki tesbihin deseni birbirini tutmuyor. Atölyenin en çok satan günlük parçası.",
            CareNote = "Cebe atılabilir, düşmeye dayanıklıdır. Yılda bir ceviz yağıyla silin."
        },

        // ------------------------------------------------------------ Sedef
        new Product
        {
            Id = 12,
            Slug = "sedef-33-beyaz-su",
            Name = "Sedef 33'lük — Beyaz Su",
            Material = Material.Sedef,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 38, WeightGram = 44,
            ImameType = ImameType.Kubbe, TasselType = TasselType.Ipek,
            Price = 8600m,
            Images = Img("sedef-01"),
            MasterName = "Vedat Usta",
            IsNew = true,
            Stock = 3,
            Story = "İstiridye kabuğunun kalın sırt kısmından kesildi. Açıyı değiştirdikçe yüzeyde mavi-yeşil bir su geçiyor; bu sedefin doğal katman yapısından geliyor, boya değil. Kesim sırasında sekiz dane kırıldı, kalanlar bu dizide.",
            CareNote = "Sedef kırılgandır, sert zemine düşürmeyin. Deterjanla temas ettirmeyin."
        },
        new Product
        {
            Id = 13,
            Slug = "sedef-99-ay-isigi",
            Name = "Sedef 99'luk — Ay Işığı",
            Material = Material.Sedef,
            BeadCount = 99, BeadDiameterMm = 8, LengthCm = 84, WeightGram = 79,
            ImameType = ImameType.Telkari, TasselType = TasselType.Ipek,
            Price = 15900m,
            Images = Img("sedef-02"),
            MasterName = "Vedat Usta",
            Stock = 2,
            Story = "Doksan dokuz sedef daneyi aynı tonda toplamak iki ay sürdü. Dizide açık ton başta, koyu ton imameye doğru gidiyor. Telkâri imame gümüş tel sarımıyla yapıldı.",
            CareNote = "Ağırlığı nedeniyle asılı saklamayın. Kesesinde düz durmalı."
        },
        new Product
        {
            Id = 14,
            Slug = "sedef-33-siyah-sedef",
            Name = "Sedef 33'lük — Siyah Sedef",
            Material = Material.Sedef,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 39, WeightGram = 46,
            ImameType = ImameType.Kesme, TasselType = TasselType.Zincir,
            Price = 11200m,
            Images = Img("sedef-03"),
            MasterName = "Vedat Usta",
            IsOneOfAKind = true,
            Stock = 1,
            Story = "Tahiti istiridyesinin koyu katmanından. Zemin neredeyse siyah, ışıkta mor ve yeşil dönüyor. Elimize on yılda üç kez bu kalitede kabuk geldi.",
            CareNote = "Doğrudan güneşte uzun süre bırakmayın; koyu sedef zamanla açılır."
        },

        // ------------------------------------------------------------ Gümüş
        new Product
        {
            Id = 15,
            Slug = "gumus-33-dovme-dane",
            Name = "Gümüş 33'lük — Dövme Dane",
            Material = Material.Gumus,
            BeadCount = 33, BeadDiameterMm = 8, LengthCm = 33, WeightGram = 62,
            ImameType = ImameType.Sade, TasselType = TasselType.Zincir,
            Price = 13500m,
            Images = Img("gumus-01"),
            MasterName = "Selim Usta",
            Stock = 2,
            Story = "925 ayar gümüş levha, her dane için ayrı ayrı çekiçle küre haline getirildi. Çekiç izleri bilerek bırakıldı; yüzeyi düzlemek işçiliğin izini siliyor. Ağırlığı elde hissedilir.",
            CareNote = "Gümüş kararır, bu doğaldır. Yumuşak gümüş bezi kullanın, kimyasal daldırma sıvısı kullanmayın."
        },
        new Product
        {
            Id = 16,
            Slug = "gumus-33-telkari-imame",
            Name = "Gümüş 33'lük — Telkâri İmame",
            Material = Material.Gumus,
            BeadCount = 33, BeadDiameterMm = 10, LengthCm = 38, WeightGram = 88,
            ImameType = ImameType.Telkari, TasselType = TasselType.Zincir,
            Price = 18700m,
            Images = Img("gumus-02"),
            MasterName = "Selim Usta",
            IsOneOfAKind = true,
            Stock = 1,
            Story = "İmame tek başına üç hafta sürdü: saç teli kalınlığında gümüş teller elle sarılıp lehimlendi. Daneler düz bırakıldı ki göz imamede kalsın. Telkâri Kapalıçarşı'da azalan bir iş.",
            CareNote = "Telkâri boşlukları hassastır, fırçayla temizlemeyin. Atölyeye getirin, ultrasonikle yapıyoruz."
        },

        // ------------------------------------------------------ Zeytin ağacı
        new Product
        {
            Id = 17,
            Slug = "zeytin-33-ege-koku",
            Name = "Zeytin Ağacı 33'lük — Ege Kökü",
            Material = Material.Zeytin,
            BeadCount = 33, BeadDiameterMm = 12, LengthCm = 45, WeightGram = 21,
            ImameType = ImameType.Kubbe, TasselType = TasselType.Deri,
            Price = 850m,
            Images = Img("zeytin-01"),
            MasterName = "Bekir Usta",
            Stock = 18,
            Story = "Ayvalık'ta sökülen yaşlı zeytin kökünden. Kök odunu gövdeden daha sert ve damarı daha karışık olur. Kokusu ilk aylarda hissedilir.",
            CareNote = "Ahşap kurumayı sevmez. Altı ayda bir birkaç damla zeytinyağıyla ovun."
        },
        new Product
        {
            Id = 18,
            Slug = "zeytin-99-budakli-dal",
            Name = "Zeytin Ağacı 99'luk — Budaklı Dal",
            Material = Material.Zeytin,
            BeadCount = 99, BeadDiameterMm = 8, LengthCm = 82, WeightGram = 33,
            ImameType = ImameType.Sade, TasselType = TasselType.Ipek,
            Price = 1290m,
            Images = Img("zeytin-02"),
            MasterName = "Bekir Usta",
            Stock = 11,
            Story = "Budak geçen dallardan kesildiği için birkaç danede koyu göbek var. Bunlar kusur değil, ağacın dal attığı nokta. Hafifliği uzun kullanımda fark ediliyor.",
            CareNote = "Nemli ortamda bırakmayın. Kuruduğunda zeytinyağıyla besleyin."
        }
    };

    public IReadOnlyList<Product> All() => Items;

    public Product? BySlug(string slug) =>
        Items.FirstOrDefault(p => string.Equals(p.Slug, slug, StringComparison.OrdinalIgnoreCase));

    public Product? ById(int id) => Items.FirstOrDefault(p => p.Id == id);

    public IReadOnlyList<Product> Related(Product product, int take = 4) =>
        Items.Where(p => p.Id != product.Id)
             .OrderByDescending(p => p.Material == product.Material)
             .ThenByDescending(p => p.BeadCount == product.BeadCount)
             .ThenBy(p => Math.Abs(p.Price - product.Price))
             .Take(take)
             .ToList();

    public IReadOnlyList<Product> Search(string term, int take = 8)
    {
        if (string.IsNullOrWhiteSpace(term))
            return Array.Empty<Product>();

        var q = term.Trim();

        return Items
            .Where(p => Contains(p.Name, q)
                     || Contains(Labels.Of(p.Material), q)
                     || Contains(p.Story, q)
                     || Contains(p.MasterName, q)
                     || Contains(p.Sku, q))
            .Take(take)
            .ToList();
    }

    private static bool Contains(string haystack, string needle) =>
        haystack.Contains(needle, StringComparison.OrdinalIgnoreCase);
}
