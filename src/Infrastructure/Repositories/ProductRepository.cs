using Application.Interfaces;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace Infrastructure.Repositories;

public class ProductRepository(ShopDbContext db) : IProductRepository
{
    public Task<List<Product>> GetAllAsync(int? categoryId, CancellationToken ct = default)
    {
        var query = db.Products.AsNoTracking();
        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);
        return query.OrderBy(p => p.Name).ToListAsync(ct);
    }
}