namespace TesbihShopV2.Models;

/// <summary>
/// Bir gorsel yuvasi. Dosya henuz yoksa ayni olcude bos bir alan cizilir;
/// dosya klasore birakildiginda kod degismeden gorsel gelir.
/// </summary>
public class MediaSlot
{
    /// <summary>Uzantisiz yol: "/img/products/kehribar-01"</summary>
    public string Path { get; set; } = "";

    public string Alt { get; set; } = "";

    public int Width { get; set; } = 800;
    public int Height { get; set; } = 800;

    /// <summary>CSS aspect-ratio degeri: "1 / 1", "16 / 9" gibi.</summary>
    public string Ratio { get; set; } = "1 / 1";

    public string Loading { get; set; } = "lazy";
    public string? FetchPriority { get; set; }
    public string CssClass { get; set; } = "";

    /// <summary>
    /// Sayfa gecisinde bu gorselin obur sayfadaki esiyle eslesmesi icin ad.
    /// Bir sayfada ayni ad iki kez gorunmemeli.
    /// </summary>
    public string? ViewTransitionName { get; set; }

    /// <summary>Bos yuvada gosterilecek dosya adi onerisi.</summary>
    public string FileHint => System.IO.Path.GetFileName(Path);
}
