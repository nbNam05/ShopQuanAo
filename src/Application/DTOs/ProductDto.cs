namespace Application.DTOs;
public record ProductDto(int Id, int CategoryId, string Name, string Sku, decimal Price, string? Brand);