using Application.Common;
using Application.DTOs;
using Application.Interfaces;

namespace Application.Services;

public interface IProductService
{
    Task<ApiResponse<List<ProductDto>>> GetAllAsync(int? categoryId, CancellationToken ct = default);
}

public class ProductService(IProductRepository repo) : IProductService
{
    public async Task<ApiResponse<List<ProductDto>>> GetAllAsync(int? categoryId, CancellationToken ct = default)
    {
        var items = await repo.GetAllAsync(categoryId, ct);
        var dtos = items
            .Select(p => new ProductDto(p.Id, p.CategoryId, p.Name, p.Sku, p.Price, p.Brand))
            .ToList();
        return ApiResponse<List<ProductDto>>.Ok(dtos);
    }
}