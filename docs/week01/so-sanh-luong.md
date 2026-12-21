# Đối chiếu sơ đồ luồng dữ liệu (Tuần 01)

- **Chức năng đối chiếu:** Lấy danh sách danh mục (`/categories`)
- **Ảnh chụp bản vẽ:** `docs/week01/<ten-file-anh>.png` *(lưu ảnh sơ đồ bạn vừa gửi vào `docs/week01/` và điền đúng tên file)*

## 1. Sequence Diagram (Mermaid)

```mermaid
sequenceDiagram
    participant R as Angular Route (app.routes.ts)
    participant UI as CategoryListComponent
    participant Svc as CategoryService (Angular)
    participant API as CategoriesController
    participant App as CategoryService (.NET)
    participant Repo as CategoryRepository
    participant DB as SQL Server (ShopDbContext)

    R->>UI: Khớp route /categories
    UI->>Svc: ngOnInit() → getAll()
    Svc->>API: HTTP GET /api/categories
    API->>App: GetAllAsync(ct)
    App->>Repo: GetAllAsync(ct)
    Repo->>DB: Categories.AsNoTracking().ToListAsync(ct)
    DB-->>Repo: List<Category> (Entity)
    Repo-->>App: List<Category>
    App-->>API: ApiResponse<List<CategoryDto>>.Ok(dtos)
    API-->>Svc: HTTP 200 OK (JSON)
    Svc-->>UI: Observable → Render giao diện
```

## 2. Bảng so sánh & Điểm khác biệt

| Bước | Tôi mô tả (Sơ đồ đã vẽ) | Thực tế (Code / Breakpoint) | Đúng / Sai | Ghi chú / Điểm khác biệt |
|---|---|---|---|---|
| 1 | `/categories` → `CategoryList` → `CategoryService` (`getAll()`) | `app.routes.ts` nạp `CategoryListComponent`, gọi `CategoryService.getAll()` | Đúng | Khớp luồng Frontend |
| 2 | `CategoryService` → `CategoriesController` (`HTTP GET` / `Json`) | `HttpClient.get` gọi `GET /api/categories`, nhận JSON | Đúng | Chưa ghi rõ URL `/api/categories` |
| 3 | `CategoriesController` → `CategoryService` → `CategoryRepository` | `CategoriesController` → `ICategoryService` → `ICategoryRepository` | Đúng | Đúng thứ tự 3 lớp |
| 4 | `CategoryService` trả `DTO` về Controller | Map `Category` → `CategoryDto` và bọc trong `ApiResponse<List<CategoryDto>>` | Thiếu chi tiết | Thiếu wrapper `ApiResponse<T>` (`Success`, `Data`, `Message`) |
| 5 | `CategoryRepository` `SELECT` từ `SQL Server Categories` | Qua `ShopDbContext` (EF Core), dùng `.AsNoTracking()` + `CancellationToken` | Thiếu chi tiết | Chưa thể hiện `ShopDbContext` và `.AsNoTracking()` |

## 3. Tổng kết 3 điểm khác biệt đã kiểm chứng bằng Breakpoint

1. **Dữ liệu trả về được bọc trong `ApiResponse<T>`:** Sơ đồ chỉ ghi trả `DTO`, nhưng khi debug ở `CategoriesController.cs` và xem tab Network thấy JSON có dạng `{ success: true, data: [...], message: null }`.
2. **Truy vấn qua `ShopDbContext` và `.AsNoTracking()`:** `CategoryRepository` không viết SQL thuần mà dùng `ShopDbContext.Categories.AsNoTracking().ToListAsync(ct)` để tối ưu hiệu năng chỉ đọc.
3. **Angular nhận `Observable`:** `CategoryService.getAll()` trả về `Observable<ApiResponse<Category[]>>` để `CategoryListComponent` subscribe rồi mới render ra giao diện.
