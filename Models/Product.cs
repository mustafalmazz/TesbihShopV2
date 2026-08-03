namespace TesbihShopV2.Models;

public enum Material
{
    Kehribar,
    OltuTasi,
    Kuka,
    Sedef,
    Gumus,
    Zeytin
}

public enum ImameType
{
    Sade,
    Kesme,
    Kubbe,
    Telkari,
    Sivri
}

public enum TasselType
{
    Ipek,
    Kilaptan,
    Deri,
    Zincir,
    Yok
}

public class Product
{
    public int Id { get; set; }
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";

    public Material Material { get; set; }
    public int BeadCount { get; set; }          // 33 veya 99
    public double BeadDiameterMm { get; set; }
    public double LengthCm { get; set; }
    public double WeightGram { get; set; }

    public ImameType ImameType { get; set; }
    public TasselType TasselType { get; set; }

    public decimal Price { get; set; }
    public decimal? OldPrice { get; set; }

    public string[] Images { get; set; } = Array.Empty<string>();
    public string MasterName { get; set; } = "";

    public bool IsOneOfAKind { get; set; }
    public bool IsNew { get; set; }

    public string Story { get; set; } = "";
    public string CareNote { get; set; } = "";
    public int Stock { get; set; }

    /// <summary>Vitrinde ve siparis satirinda gosterilen stok kodu.</summary>
    public string Sku => $"TD-{Material.ToString()[..3].ToUpperInvariant()}-{Id:D3}";

    public bool InStock => Stock > 0;

    /// <summary>Uzantisiz yol; gercek dosyayi MediaService cozer.</summary>
    public string PrimaryImage => Images.Length > 0 ? Images[0] : "/img/products/placeholder";

    public string SecondaryImage => Images.Length > 1 ? Images[1] : PrimaryImage;

    public string PriceText => Money.Fmt(Price);

    public string? OldPriceText => OldPrice.HasValue ? Money.Fmt(OldPrice.Value) : null;

    /// <summary>Kart altindaki mono satir: "33 dane · 10 mm".</summary>
    public string SpecLine => $"{BeadCount} dane · {BeadDiameterMm:0.#} mm";
}

public static class Money
{
    /// <summary>Tum fiyatlar tr-TR bicimiyle: 12.400 ₺</summary>
    public static string Fmt(decimal value) => value.ToString("#,##0 ₺");
}

/// <summary>Enum degerlerinin kullaniciya gorunen Turkce karsiliklari.</summary>
public static class Labels
{
    public static string Of(Material m) => m switch
    {
        Material.Kehribar => "Kehribar",
        Material.OltuTasi => "Oltu taşı",
        Material.Kuka => "Kuka",
        Material.Sedef => "Sedef",
        Material.Gumus => "Gümüş",
        Material.Zeytin => "Zeytin ağacı",
        _ => m.ToString()
    };

    public static string Of(ImameType i) => i switch
    {
        ImameType.Sade => "Sade",
        ImameType.Kesme => "Kesme",
        ImameType.Kubbe => "Kubbe",
        ImameType.Telkari => "Telkâri",
        ImameType.Sivri => "Sivri",
        _ => i.ToString()
    };

    public static string Of(TasselType t) => t switch
    {
        TasselType.Ipek => "İpek püskül",
        TasselType.Kilaptan => "Kılaptan püskül",
        TasselType.Deri => "Deri püskül",
        TasselType.Zincir => "Gümüş zincir",
        TasselType.Yok => "Püskülsüz",
        _ => t.ToString()
    };

    /// <summary>
    /// Olcu izgarasi icin kisa bicim: baslik zaten "Püskül" oldugu icin
    /// degerde tekrar etmiyor.
    /// </summary>
    public static string ShortOf(TasselType t) => t switch
    {
        TasselType.Ipek => "İpek",
        TasselType.Kilaptan => "Kılaptan",
        TasselType.Deri => "Deri",
        TasselType.Zincir => "Gümüş zincir",
        TasselType.Yok => "Yok",
        _ => t.ToString()
    };

    /// <summary>Malzeme koleksiyonu icin tek cumlelik tanim.</summary>
    public static string DescriptionOf(Material m) => m switch
    {
        Material.Kehribar => "Sıkma ve damla kehribar. Işık geçirir, elde ısınır.",
        Material.OltuTasi => "Erzurum'dan gelen ham taş, tezgâhta kesilip mumla parlatılır.",
        Material.Kuka => "Sert hindistan cevizi kabuğu. Kullandıkça koyulaşır.",
        Material.Sedef => "İstiridye kabuğundan kesme dane. Açıya göre rengi döner.",
        Material.Gumus => "925 ayar, dövme ve telkâri işçilikli daneler.",
        Material.Zeytin => "Ege'den yaşlı zeytin kökü. Damarı her danede farklı.",
        _ => ""
    };
}
