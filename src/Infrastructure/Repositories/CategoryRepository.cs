using Application.Interfaces;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace Infrastructure.Repositories;

public class CategoryRepository(ShopDbContext db) : ICategoryRepository
{
    public Task<List<Category>> GetAllActiveAsync(CancellationToken ct = default) =>
        db.Categories.AsNoTracking().Where(c => c.IsActive).OrderBy(c => c.Name).ToListAsync(ct);

    public Task<Category?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.Categories.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id && c.IsActive, ct);
}