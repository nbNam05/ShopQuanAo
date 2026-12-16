using Domain.Entities;
namespace Application.Interfaces;

public interface IProductRepository
{
    Task<List<Product>> GetAllAsync(int? categoryId, CancellationToken ct = default);
}