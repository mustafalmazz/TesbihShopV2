using Microsoft.AspNetCore.Mvc;
using TesbihShopV2.Models;
using TesbihShopV2.Services;

namespace TesbihShopV2.Controllers;

public class HomeController : Controller
{
    private readonly IProductRepository _repo;
    private readonly IReviewRepository _reviews;

    public HomeController(IProductRepository repo, IReviewRepository reviews)
    {
        _repo = repo;
        _reviews = reviews;
    }

    public IActionResult Index()
    {
        ViewData["Active"] = "home";
        ViewData["Description"] = "Kapalıçarşı'da 1968'den beri tesbih işleyen aile atölyesi. Kehribar, oltu taşı, kuka ve sedef tesbihler; her parça elde tornalanır.";

        var model = new HomeViewModel
        {
            OneOfAKind = _repo.All().Where(p => p.IsOneOfAKind || p.Stock <= 2).Take(6).ToList(),
            Materials = new[] { Material.Kehribar, Material.OltuTasi, Material.Kuka, Material.Sedef }
                .Select(m => new MaterialCard
                {
                    Material = m,
                    Count = _repo.All().Count(p => p.Material == m),
                    Sample = _repo.All().First(p => p.Material == m)
                }).ToList(),
            Reviews = _reviews.Featured(8)
        };

        return View(model);
    }

    public IActionResult About()
    {
        ViewData["Active"] = "about";
        ViewData["Title"] = "Atölye";
        ViewData["Description"] = "Kalpakçılar Caddesi'ndeki tezgâhımızda üç kuşaktır tesbih yapıyoruz. Ham blok seçiminden dizime kadar dört aşama.";
        return View();
    }

    public IActionResult Contact()
    {
        ViewData["Active"] = "contact";
        ViewData["Title"] = "İletişim";
        ViewData["Description"] = "Kapalıçarşı Kalpakçılar Caddesi'ndeki atölyeye gelin, telefon veya WhatsApp'tan yazın.";
        return View();
    }

    public IActionResult Favorites()
    {
        ViewData["Title"] = "Favorilerim";
        ViewData["Description"] = "Beğendiğiniz tesbihleri bir arada tutun.";
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult NotFoundPage()
    {
        Response.StatusCode = 404;
        ViewData["Title"] = "Sayfa bulunamadı";
        return View("NotFound");
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        ViewData["Title"] = "Bir şeyler ters gitti";
        return View();
    }
}
