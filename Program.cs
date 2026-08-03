using System.Globalization;
using TesbihShopV2.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<IProductRepository, ProductRepository>();
builder.Services.AddSingleton<IMediaService, MediaService>();
builder.Services.AddSingleton<IReviewRepository, ReviewRepository>();

var app = builder.Build();

// Fiyatlar ve tarihler her zaman tr-TR bicimlendirilir.
var tr = new CultureInfo("tr-TR");
CultureInfo.DefaultThreadCurrentCulture = tr;
CultureInfo.DefaultThreadCurrentUICulture = tr;

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/hata");
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.UseStatusCodePagesWithReExecute("/bulunamadi", "?code={0}");

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

app.MapControllerRoute("products-detail", "urun/{slug}", new { controller = "Products", action = "Detail" });
app.MapControllerRoute("products", "koleksiyon", new { controller = "Products", action = "Index" });
app.MapControllerRoute("guide", "rehber", new { controller = "Guide", action = "Index" });
app.MapControllerRoute("about", "atolye", new { controller = "Home", action = "About" });
app.MapControllerRoute("contact", "iletisim", new { controller = "Home", action = "Contact" });
app.MapControllerRoute("favorites", "favoriler", new { controller = "Home", action = "Favorites" });
app.MapControllerRoute("checkout-done", "odeme/onay", new { controller = "Checkout", action = "Confirmation" });
app.MapControllerRoute("checkout", "odeme", new { controller = "Checkout", action = "Index" });
app.MapControllerRoute("notfound", "bulunamadi", new { controller = "Home", action = "NotFoundPage" });
app.MapControllerRoute("error", "hata", new { controller = "Home", action = "Error" });

app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

app.Run();
