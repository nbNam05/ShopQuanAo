# CLAUDE.md — Quy chuẩn dự án ShopQuanAo

## 1. Tổng quan kiến trúc
- **Backend (.NET):** Clean Architecture 4 lớp trong `src/`:
  - `Domain`: Entities (`Product`, `Category`). Không phụ thuộc lớp nào.
  - `Application`: `DTOs`, `Interfaces` (`I*Repository`), `Services` (`I*Service`, `*Service`), `Common/ApiResponse<T>`.
  - `Infrastructure`: `ShopDbContext`, `Repositories` (`*Repository`).
  - `Api`: `Program.cs`, `Controllers` (`[ApiController]`, `[Route("api/[controller]")]`).
- **Frontend:** Angular trong `client/` (chạy tại `http://localhost:4200`).
- **Luồng dữ liệu:** `Angular → Controller → Service → Repository → ShopDbContext → SQL Server`.

## 2. Lệnh build & chạy
- Build backend: `dotnet build` (tại gốc repo)
- Chạy API: `dotnet run --project src/Api --launch-profile https` (Swagger tại `/swagger`)
- Chạy Frontend: `cd client && npm ci && ng serve`

## 3. Quy ước code (DI, DTO & Mapping, Repository)
- **Dependency Injection:** Đăng ký `DbContext`, `I*Repository`, `I*Service` với vòng đời `Scoped` trong `src/Api/Program.cs`. Tuyệt đối không inject `ShopDbContext` (Scoped) vào service `Singleton`.
- **Primary Constructor & Async:** Dùng primary constructor và truyền `CancellationToken ct = default` cho mọi hàm async.
- **DTO & Mapping:** Controller chỉ nhận/trả DTO, không trả trực tiếp Entity. Map Entity sang DTO trong Service.
  - Đúng: `items.Select(p => new ProductDto(p.Id, p.CategoryId, p.Name, p.Sku, p.Price, p.Brand)).ToList()`
  - Sai: Trả trực tiếp `List<Product>` từ Controller hoặc Repository.
- **Repository Pattern:** Interface đặt ở `Application/Interfaces`, implementation đặt ở `Infrastructure/Repositories`. Luôn dùng `.AsNoTracking()` cho truy vấn chỉ đọc.
  - Đúng: `db.Products.AsNoTracking().OrderBy(p => p.Name).ToListAsync(ct)`
  - Sai: Gọi `db.Products.ToListAsync()` thiếu `AsNoTracking()` khi chỉ đọc.

## 4. Định dạng API Response chuẩn
- Mọi endpoint trả về `ApiResponse<T>` (`Success`, `Data`, `Message`):
  - Đúng: `return ApiResponse<List<ProductDto>>.Ok(dtos);` hoặc `ApiResponse<T>.Fail("Thông báo lỗi");`
  - Sai: `return Ok(dtos);` (thiếu wrapper `ApiResponse<T>`).

## 5. Quy tắc bảo mật
- Không commit connection string thật, mật khẩu, hoặc secret vào repo hay `CLAUDE.md`.
- Dùng `appsettings.Development.json` (đã ignore) hoặc `dotnet user-secrets` cho chuỗi kết nối `ShopDb`.
- Cấu hình CORS (`app.UseCors("Angular")`) phải đặt trước `app.MapControllers()` trong `Program.cs`.

## 6. Kỷ luật AI
- **No-AI 15 phút:** Khi gặp lỗi build, môi trường, CORS, SQL, tự đọc stack trace, đặt breakpoint và khoanh vùng tối thiểu 15 phút trước khi hỏi AI. Ghi lại vào `docs/setup-notes.md`.
- **3-Strike:** Nếu AI sửa 3 lần vẫn không hết lỗi, dừng lại, tự debug hoặc hỏi Mentor.
- **Context Engineering:** Chỉ đính kèm 3–5 file liên quan khi hỏi, không quét toàn repo; dùng `/compact` khi phiên dài.
