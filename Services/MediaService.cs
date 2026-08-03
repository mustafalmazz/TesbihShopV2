namespace TesbihShopV2.Services;

public interface IMediaService
{
    /// <summary>
    /// Uzantisiz yol alir ("/img/products/kehribar-01"), wwwroot'ta bulunan ilk
    /// dosyanin tam yolunu dondurur. Hicbiri yoksa null.
    /// </summary>
    string? Resolve(string basePath);

    bool Exists(string basePath);
}

public class MediaService : IMediaService
{
    /// <summary>Aranan uzantilar, tercih sirasina gore.</summary>
    private static readonly string[] Extensions =
        { ".webp", ".avif", ".jpg", ".jpeg", ".png", ".svg" };

    private readonly IWebHostEnvironment _env;

    public MediaService(IWebHostEnvironment env) => _env = env;

    public string? Resolve(string basePath)
    {
        if (string.IsNullOrWhiteSpace(basePath))
            return null;

        var relative = basePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);

        foreach (var ext in Extensions)
        {
            var full = Path.Combine(_env.WebRootPath, relative + ext);
            if (File.Exists(full))
                return basePath + ext;
        }

        return null;
    }

    public bool Exists(string basePath) => Resolve(basePath) is not null;
}
