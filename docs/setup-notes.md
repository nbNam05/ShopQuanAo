# Setup notes
> Bài làm cá nhân: repo, DB và đề tài tự dựng.
> Phiên bản .NET: đề cương gốc ghi .NET 9, được cho phép dùng .NET 11.

## Phiên bản công cụ
| Công cụ | Phiên bản |
|---|---|
| .NET SDK | 11.0.101 (ghim bằng global.json; máy còn thêm 10.0.401) |
| Node.js / npm | v24.15.0 / 11.12.1 |
| Angular CLI | 22.3.1 |
| SQL Server / SSMS | <kết quả @@VERSION> / 20.x |
| Git | 2.53.0.windows.3 |
| VS Code | 1.151.0  |
| Claude Code | 2.1.346 |

## Nhật ký lỗi
| # | Triệu chứng | Nguyên nhân | Cách xử lý | Thời gian tự xử lý | Có dùng AI? |
|1|không lưu được backup|sai path|chỉnh path|1 phút|không dùng AI|
|2|không chạy được backend|sai lệnh chạy|chỉnh lệnh|3 phút| dùng AI|
|3|không chạy được frontend|code sai|10 phút| dùng AI|