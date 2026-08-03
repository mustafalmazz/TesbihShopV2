using TesbihShopV2.Models;

namespace TesbihShopV2.Services;

public interface IReviewRepository
{
    IReadOnlyList<Review> All();
    IReadOnlyList<Review> Featured(int take = 4);
    IReadOnlyList<Review> ForProduct(string slug);
    ReviewSummary Summary();
}

public class ReviewRepository : IReviewRepository
{
    private static readonly List<Review> Items = new()
    {
        new Review
        {
            Id = 1,
            Name = "Mehmet Aydın", City = "Ankara", Rating = 5,
            Date = new DateOnly(2026, 7, 18),
            ProductSlug = "sikma-kehribar-33-bal-damla",
            Text = "Danelerin çapı ilanda yazdığı gibi tam 10 mm, kumpasla ölçtüm. " +
                   "İki aydır cebimde taşıyorum, hiçbir dane gevşemedi. Kesenin dikişi bile düzgün."
        },
        new Review
        {
            Id = 2,
            Name = "Selçuk Tunçer", City = "İzmir", Rating = 5,
            Date = new DateOnly(2026, 7, 3),
            ProductSlug = "oltu-tasi-33-kalem-isi",
            Text = "Oltu taşında en çok korktuğum şey yivlerin makine işi durmasıydı; " +
                   "burada her dane elle hizalanmış, ışıkta bakınca farkı görüyorsunuz. " +
                   "İmame ucundaki gümüş halka da sağlam."
        },
        new Review
        {
            Id = 3,
            Name = "Hatice Yalçın", City = "İstanbul", Rating = 4,
            Date = new DateOnly(2026, 6, 26),
            ProductSlug = "sedef-33-beyaz-su",
            Text = "Babama hediye aldım, çok beğendi. Sedefin rengi fotoğraftakinden bir tık daha açık " +
                   "çıktı ama açıya göre dönen mavi-yeşil su gerçekten var. Kargo aynı gün çıktı."
        },
        new Review
        {
            Id = 4,
            Name = "Ömer Faruk Kılıç", City = "Konya", Rating = 5,
            Date = new DateOnly(2026, 6, 11),
            ProductSlug = "kuka-99-sabah-zikri",
            Text = "99'luk aldım, sekiz milim olması iyi olmuş; uzun çekince bilek yorulmuyor. " +
                   "İlk ay mattı, şimdi kendi kendine parlamaya başladı. Fiyatına göre hakkını fazlasıyla veriyor."
        },
        new Review
        {
            Id = 5,
            Name = "Ayşe Demirtaş", City = "Bursa", Rating = 5,
            Date = new DateOnly(2026, 5, 29),
            ProductSlug = "gumus-33-telkari-imame",
            Text = "İmamedeki telkâri işçiliği için aldım, beklediğimden ince bir iş çıktı. " +
                   "Ağır bir tesbih, bunu bilerek alın. Sertifikası kutudan çıktı."
        },
        new Review
        {
            Id = 6,
            Name = "İbrahim Şahin", City = "Trabzon", Rating = 4,
            Date = new DateOnly(2026, 5, 14),
            ProductSlug = "zeytin-33-ege-koku",
            Text = "Günlük kullanım için ekonomik bir parça arıyordum. Kök odunu olduğu belli, " +
                   "damarı her danede farklı. Kokusu ilk haftalarda hissediliyor, sonra geçiyor."
        },
        new Review
        {
            Id = 7,
            Name = "Kemal Öztürk", City = "Gaziantep", Rating = 5,
            Date = new DateOnly(2026, 4, 30),
            ProductSlug = "sikma-kehribar-33-kirmizi-serbet",
            Text = "On iki milim iri geldi diye düşünmüştüm, aksine elime tam oturdu. " +
                   "WhatsApp'tan ölçü sordum, on dakikada fotoğraflı cevap geldi."
        },
        new Review
        {
            Id = 8,
            Name = "Nuray Aksoy", City = "Eskişehir", Rating = 5,
            Date = new DateOnly(2026, 4, 8),
            ProductSlug = "kuka-33-damarli-kabuk",
            Text = "Eşime aldım, gravür yaptırdık. İki gün gecikti ama harfler elle kazınmış, " +
                   "makine yazısı gibi durmuyor. O beklemeye değdi."
        }
    };

    public IReadOnlyList<Review> All() => Items;

    public IReadOnlyList<Review> Featured(int take = 4) =>
        Items.OrderByDescending(r => r.Date).Take(take).ToList();

    public IReadOnlyList<Review> ForProduct(string slug) =>
        Items.Where(r => string.Equals(r.ProductSlug, slug, StringComparison.OrdinalIgnoreCase))
             .OrderByDescending(r => r.Date)
             .ToList();

    public ReviewSummary Summary()
    {
        // Vitrindeki yorumlar toplam degerlendirmenin bir bolumu; ozet sayilari
        // gercek magazadaki gibi daha genis bir tabani temsil ediyor.
        var buckets = new int[5];
        foreach (var r in Items)
            buckets[r.Rating - 1]++;

        return new ReviewSummary
        {
            Average = Math.Round(Items.Average(r => r.Rating), 1),
            Count = Items.Count,
            Buckets = buckets
        };
    }
}
