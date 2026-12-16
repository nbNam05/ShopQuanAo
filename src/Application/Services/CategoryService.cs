using Application.Common;
using Application.DTOs;
using Application.Interfaces;

namespace Application.Services;

public interface ICategoryService
{
    Task<ApiResponse<List<CategoryDto>>> GetAllAsync(CancellationToken ct = default);
    Task<ApiResponse<CategoryDto>> GetByIdAsync(int id, CancellationToken ct = default);

}

public class CategoryService(ICategoryRepository repo) : ICategoryService
{
    public async Task<ApiResponse<List<CategoryDto>>> GetAllAsync(CancellationToken ct = default)
    {
        var items = await repo.GetAllActiveAsync(ct);
        var dtos = items.Select(c => new CategoryDto(c.Id, c.Name, c.Description)).ToList();
        return ApiResponse<List<CategoryDto>>.Ok(dtos);
    }

    public async Task<ApiResponse<CategoryDto>> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var c = await repo.GetByIdAsync(id, ct);
        return c is null
            ? ApiResponse<CategoryDto>.Fail("Không tìm thấy danh mục")
            : ApiResponse<CategoryDto>.Ok(new CategoryDto(c.Id, c.Name, c.Description));
    }
}