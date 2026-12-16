CREATE DATABASE ShopQuanAo;
GO
USE ShopQuanAo;
GO
CREATE TABLE Categories (
  Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(100) NOT NULL,
  Description NVARCHAR(300) NULL, IsActive BIT NOT NULL DEFAULT 1);
CREATE TABLE Products (
  Id INT IDENTITY PRIMARY KEY, CategoryId INT NOT NULL REFERENCES Categories(Id),
  Name NVARCHAR(200) NOT NULL, Sku VARCHAR(50) NOT NULL UNIQUE,
  Price DECIMAL(18,0) NOT NULL, Brand NVARCHAR(100) NULL,
  CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME());
CREATE TABLE ProductVariants (
  Id INT IDENTITY PRIMARY KEY, ProductId INT NOT NULL REFERENCES Products(Id),
  Size VARCHAR(10) NOT NULL, Color NVARCHAR(30) NOT NULL, Stock INT NOT NULL DEFAULT 0);
CREATE TABLE Customers (
  Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(150) NOT NULL,
  Phone VARCHAR(20) NULL, Email VARCHAR(150) NULL);
CREATE TABLE Orders (
  Id INT IDENTITY PRIMARY KEY, CustomerId INT NOT NULL REFERENCES Customers(Id),
  OrderDate DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  Status VARCHAR(20) NOT NULL DEFAULT 'New', TotalAmount DECIMAL(18,0) NOT NULL DEFAULT 0);
CREATE TABLE OrderItems (
  Id INT IDENTITY PRIMARY KEY, OrderId INT NOT NULL REFERENCES Orders(Id),
  ProductVariantId INT NOT NULL REFERENCES ProductVariants(Id),
  Quantity INT NOT NULL, UnitPrice DECIMAL(18,0) NOT NULL);


  --Seed dữ liệu giả
  INSERT Categories(Name, Description) VALUES
 (N'Áo thun', N'Áo thun nam nữ'), (N'Áo sơ mi', N'Sơ mi công sở'),
 (N'Quần jean', N'Quần jean các kiểu'), (N'Váy', N'Váy đầm'), (N'Phụ kiện', N'Nón, thắt lưng');
INSERT Products(CategoryId, Name, Sku, Price, Brand) VALUES
 (1, N'Áo thun basic trắng', 'AT001', 150000, N'ShopA'),
 (1, N'Áo thun polo xanh', 'AT002', 220000, N'ShopA'),
 (3, N'Quần jean slim', 'QJ001', 450000, N'ShopB');

 --Backup rồi restore
 BACKUP DATABASE ShopQuanAo TO DISK = N'C:\Dev\ShopQuanAo\Backup\ShopQuanAo.bak' WITH INIT;

 --drop
 USE master;
ALTER DATABASE ShopQuanAo SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE ShopQuanAo;

--ktra
SELECT COUNT(*) FROM sys.tables;
SELECT 'Categories', COUNT(*) FROM Categories
UNION ALL SELECT 'Products', COUNT(*) FROM Products
UNION ALL SELECT 'Orders', COUNT(*) FROM Orders;