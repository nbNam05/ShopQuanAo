using Domain.Entities;
namespace Application.Interfaces;

public interface ICategoryRepository
{
    Task<List<Category>> GetAllActiveAsync(CancellationToken ct = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken ct = default);
}