namespace TesbihShopV2.Models;

public class MaterialCard
{
    public Material Material { get; set; }
    public int Count { get; set; }
    public Product Sample { get; set; } = default!;
}

public class HomeViewModel
{
    public List<MaterialCard> Materials { get; set; } = new();
    public List<Product> OneOfAKind { get; set; } = new();
    public IReadOnlyList<Review> Reviews { get; set; } = Array.Empty<Review>();
}

public class ProductListViewModel
{
    public IReadOnlyList<Product> Products { get; set; } = Array.Empty<Product>();

    public IReadOnlyList<Material> Materials { get; set; } = Array.Empty<Material>();
    public IReadOnlyList<ImameType> Imames { get; set; } = Array.Empty<ImameType>();

    public double MinDiameter { get; set; }
    public double MaxDiameter { get; set; }
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }

    /// <summary>Adres cubugundan gelen on secili malzeme filtresi.</summary>
    public string? PresetMaterial { get; set; }
}

public class ProductDetailViewModel
{
    public Product Product { get; set; } = default!;
    public IReadOnlyList<Product> Related { get; set; } = Array.Empty<Product>();
}
