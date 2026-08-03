using Microsoft.AspNetCore.Mvc;
using TesbihShopV2.Services;

namespace TesbihShopV2.Controllers;

public class GuideController : Controller
{
    private readonly IProductRepository _repo;

    public GuideController(IProductRepository repo) => _repo = repo;

    public IActionResult Index()
    {
        ViewData["Active"] = "guide";
        ViewData["Title"] = "Hangi tesbih bana uygun?";
        ViewData["Description"] = "Dört soruda kullanım amacınıza, el büyüklüğünüze ve bütçenize uygun üç tesbih önerelim.";
        return View(_repo.All());
    }
}
