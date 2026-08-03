using Microsoft.AspNetCore.Mvc;
using TesbihShopV2.Models;
using TesbihShopV2.Services;

namespace TesbihShopV2.Controllers;

public class ProductsController : Controller
{
    private readonly IProductRepository _repo;

    public ProductsController(IProductRepository repo) => _repo = repo;

    /// <summary>
    /// Koleksiyon sayfasi. Filtreleme tarayicida yapiliyor; sunucu yalnizca
    /// tam listeyi ve filtre araliklarini veriyor.
    /// </summary>
    public IActionResult Index(string? malzeme)
    {
        var all = _repo.All();

        ViewData["Active"] = "products";
        ViewData["Title"] = "Koleksiyon";
        ViewData["Description"] = "Kehribar, oltu taşı, kuka, sedef, gümüş ve zeytin ağacından 33'lük ve 99'luk tesbihler. Dane çapı ve fiyata göre süzün.";

        var model = new ProductListViewModel
        {
            Products = all,
            Materials = all.Select(p => p.Material).Distinct().OrderBy(m => m).ToList(),
            Imames = all.Select(p => p.ImameType).Distinct().OrderBy(i => i).ToList(),
            MinDiameter = all.Min(p => p.BeadDiameterMm),
            MaxDiameter = all.Max(p => p.BeadDiameterMm),
            MinPrice = all.Min(p => p.Price),
            MaxPrice = all.Max(p => p.Price),
            PresetMaterial = Enum.TryParse<Material>(malzeme, true, out var m) ? m.ToString() : null
        };

        return View(model);
    }

    [Route("urun/{slug}")]
    public IActionResult Detail(string slug)
    {
        var product = _repo.BySlug(slug);
        if (product is null)
            return RedirectToAction(nameof(HomeController.NotFoundPage), "Home");

        ViewData["Active"] = "products";
        ViewData["Title"] = product.Name;
        ViewData["Description"] = product.Story.Length > 155 ? product.Story[..152] + "..." : product.Story;
        ViewData["OgImage"] = product.PrimaryImage;

        return View(new ProductDetailViewModel
        {
            Product = product,
            Related = _repo.Related(product)
        });
    }
}
