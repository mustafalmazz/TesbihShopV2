using Microsoft.AspNetCore.Mvc;

namespace TesbihShopV2.Controllers;

public class CheckoutController : Controller
{
    public IActionResult Index()
    {
        ViewData["Title"] = "Ödeme";
        ViewData["Description"] = "Bilgiler, teslimat ve özet adımlarıyla siparişinizi tamamlayın.";
        return View();
    }

    public IActionResult Confirmation()
    {
        ViewData["Title"] = "Siparişiniz alındı";
        return View();
    }
}
