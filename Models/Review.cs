namespace TesbihShopV2.Models;

public class Review
{
    public int Id { get; set; }

    /// <summary>Yorumu yazan kisi — soyadi kisaltilmis gosterilir.</summary>
    public string Name { get; set; } = "";

    public string City { get; set; } = "";

    /// <summary>1–5 arasi.</summary>
    public int Rating { get; set; }

    public DateOnly Date { get; set; }

    /// <summary>Yorumun yazildigi urunun slug'i.</summary>
    public string ProductSlug { get; set; } = "";

    public string Text { get; set; } = "";

    /// <summary>Siparis kaydiyla eslesen yorum.</summary>
    public bool Verified { get; set; } = true;

    public string DateText => Date.ToString("d MMMM yyyy");

    /// <summary>Baş harflerden avatar: "Mehmet A." -> "MA"</summary>
    public string Initials
    {
        get
        {
            var parts = Name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length == 0) return "?";
            var first = parts[0][..1];
            var last = parts.Length > 1 ? parts[^1][..1] : "";
            return (first + last).ToUpperInvariant();
        }
    }
}

public class ReviewSummary
{
    public double Average { get; set; }
    public int Count { get; set; }

    /// <summary>Yildiz basina adet: [0] = 1 yildiz … [4] = 5 yildiz.</summary>
    public int[] Buckets { get; set; } = new int[5];

    public string AverageText => Average.ToString("0.0");

    public int PercentOf(int stars) =>
        Count == 0 ? 0 : (int)Math.Round(Buckets[stars - 1] * 100.0 / Count);
}
