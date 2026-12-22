# CLAUDE.md — Quy chuẩn dự án ShopQuanAo
## 1. Tổng quan kiến trúc
- **Backend (.NET 11):** Clean Architecture 4 project trong `src/`:
  - `Domain`: Entities (`Product`, `Category`). Không phụ thuộc lớp nào.
  - `Application`: `DTOs`, `Interfaces` (`I*Repository`), `Services` (`I*Service`, `*Service`), `Common/ApiResponse<T>`.
  - `Infrastructure`: `ShopDbContext`, `Repositories` (`*Repository`).
  - `Api`: `Program.cs`, `Controllers`.
- **Đối chiếu 3 lớp:** Presentation = `Api`; Business = `Application`; Data Access = `Infrastructure`.
- **Frontend (Angular 22):** nằm trong `client/`, chạy tại `http://localhost:4200`.
- **Luồng dữ liệu:** `Angular → Controller → Service → Repository → ShopDbContext → SQL Server`.
- Không gọi tắt qua lớp: Controller không dùng `ShopDbContext` hay Repository trực tiếp.

## 2. Lệnh build, chạy và test
- Build backend: `dotnet build` (tại gốc repo)
- Chạy API: `dotnet run --project src/Api --launch-profile https` (Swagger tại `https://localhost:7008/swagger`)
- Chạy frontend: `cd client && npm ci && npx ng serve`
- Build frontend: `cd client && npx ng build`
- Test frontend: `cd client && npx ng test --watch=false`
- Backend chưa có project test. `[CẦN XÁC NHẬN]`

## 3. Quy ước đặt tên
- Class, method, property C#: `PascalCase`. Tham số, biến cục bộ: `camelCase`. Interface bắt đầu bằng `I`.
- Hàm bất đồng bộ ở Service và Repository kết thúc bằng `Async`; action của Controller thì không.
  - Đúng: `GetByIdAsync` (Service), `GetById` (Controller)
  - Sai: `GetById` (Service)
- Đặt tên theo vai trò: `CategoriesController`, `CategoryService`, `CategoryRepository`, `CategoryDto`.
- Bảng SQL dùng danh từ số nhiều: `Categories`, `Products`.

## 4. Quy ước code backend
### Dependency Injection
- Đăng ký `ShopDbContext` bằng `AddDbContext` (mặc định `Scoped`), `I*Repository` và `I*Service` bằng `AddScoped` trong `src/Api/Program.cs`.
- Không inject `ShopDbContext` (Scoped) vào service `Singleton`.
- Nhận phụ thuộc qua primary constructor.
  - Đúng: `public class CategoryService(ICategoryRepository repo) : ICategoryService`
  - Sai: `var repo = new CategoryRepository(db);` trong Service.

### Async
- Truyền `CancellationToken` xuyên suốt từ Controller đến EF Core. Service và Repository khai báo `CancellationToken ct = default`.
  - Đúng: `await repo.GetAllAsync(categoryId, ct)`
  - Sai: `await repo.GetAllAsync(categoryId)`

### DTO & Mapping
- Khai báo DTO bằng `record` trong `Application/DTOs`.
- Repository trả Entity. Service map Entity sang DTO. Controller chỉ nhận/trả DTO, không để lộ Entity ra ngoài API.
  - Đúng (Service): `items.Select(c => new CategoryDto(c.Id, c.Name, c.Description)).ToList()`
  - Sai: Service hoặc Controller trả `List<Category>`.

### Repository Pattern
- Đặt interface ở `Application/Interfaces`, implementation ở `Infrastructure/Repositories`.
- Dùng `.AsNoTracking()` cho mọi truy vấn chỉ đọc.
  - Đúng: `db.Products.AsNoTracking().OrderBy(p => p.Name).ToListAsync(ct)`
  - Sai: `db.Products.ToListAsync()`
- Lọc danh mục theo `IsActive` ngay trong Repository, không trả danh mục đã ẩn.

### Controller
- Gắn `[ApiController]` và `[Route("api/[controller]")]`; ràng buộc kiểu cho tham số route.
  - Đúng: `[HttpGet("{id:int}")]`
  - Sai: `[HttpGet("get-category")]`

## 5. Định dạng API response chuẩn
- Mọi endpoint trả `ApiResponse<T>` gồm `success`, `data`, `message`. Service tạo wrapper, Controller chọn mã HTTP.
  - Đúng (Service): `return ApiResponse<List<ProductDto>>.Ok(dtos);`
  - Đúng (Controller): `return result.Success ? Ok(result) : NotFound(result);`
  - Sai: `return Ok(dtos);` (thiếu wrapper), hoặc trả `200` khi `Success = false`.
- Thành công: `200`. Không tìm thấy: `404` kèm `ApiResponse<T>.Fail("Không tìm thấy danh mục")`.
- Lỗi dữ liệu đầu vào (`400`) và lỗi hệ thống (`500`) cũng bọc trong `ApiResponse<T>`. `[CẦN XÁC NHẬN]`

## 6. Quy ước code Angular
- Đặt trang ở `pages/<ten>/<ten>.component.ts`, service ở `services/`, interface ở `models/api.models.ts`.
- Dùng standalone component, `inject()`, `signal`/`computed` và cú pháp `@if`/`@for`.
- Chỉ gọi HTTP trong service, trả về `Observable<ApiResponse<T>>`. Lấy địa chỉ API từ `API_BASE` trong `core/api.config.ts`.
  - Đúng: ``this.http.get<ApiResponse<Category[]>>(`${API_BASE}/categories`)``
  - Sai: gọi `http.get('https://localhost:7008/api/categories')` trong component.
- Mỗi trang gọi API phải xử lý trạng thái đang tải và lỗi; trang danh sách xử lý thêm trạng thái rỗng.

## 7. Quy tắc bảo mật
- Không ghi connection string thật, mật khẩu hoặc secret vào repo hay `CLAUDE.md`.
- Lưu chuỗi kết nối `ShopDb` bằng User Secrets:
  - Đúng: `dotnet user-secrets set "ConnectionStrings:ShopDb" "<chuỗi kết nối>" --project src/Api`
  - Sai: ghi chuỗi kết nối vào `appsettings.json`.
- Không dùng tài khoản `sa`; dùng login riêng cho môi trường dev.
- CORS chỉ cho phép origin của frontend. Đặt `app.UseCors("Angular")` trước `app.MapControllers()`.

## 8. Kỷ luật AI
- **No-AI 15 phút:** Khi gặp lỗi build, môi trường, CORS, SQL: tự đọc stack trace, đặt breakpoint, khoanh vùng tối thiểu 15 phút trước khi hỏi AI. Ghi vào `docs/setup-notes.md`.
- **3-Strike:** AI sửa 3 lần vẫn không hết lỗi thì dừng lại, tự debug hoặc hỏi Mentor.
- **Khoanh vùng ngữ cảnh:** Chỉ đưa 3–5 file liên quan, không quét toàn repo. Dùng `/compact` khi phiên vượt khoảng 30 lượt; mở phiên mới khi đổi đầu việc.
- **Prompt cụ thể:** Ghi rõ file, mục tiêu và điều đã thử.
  - Đúng: "Đọc `Program.cs`, giải thích vì sao CORS chặn `/api/categories`; tôi đã kiểm tra origin."
  - Sai: "Sửa lỗi giúp em."
