USE master;
GO
IF DB_ID('FinalTekrarDB') IS NOT NULL
BEGIN
    ALTER DATABASE FinalTekrarDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE FinalTekrarDB;
END;
GO
CREATE DATABASE FinalTekrarDB;
GO
USE FinalTekrarDB;
GO

CREATE TABLE dbo.Kategoriler (
    KategoriID INT PRIMARY KEY IDENTITY(1,1),
    KategoriAdi NVARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE dbo.Urunler (
    UrunID INT PRIMARY KEY IDENTITY(1,1),
    KategoriID INT NOT NULL,
    UrunAdi NVARCHAR(150) NOT NULL,
    BirimFiyat DECIMAL(10,2) NOT NULL CHECK (BirimFiyat > 0),
    StokMiktari INT NOT NULL DEFAULT 0 CHECK (StokMiktari >= 0),
    AktifMi BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_Urunler_Kategoriler FOREIGN KEY (KategoriID) REFERENCES dbo.Kategoriler(KategoriID)
);

CREATE TABLE dbo.Musteriler (
    MusteriID INT PRIMARY KEY IDENTITY(1,1),
    Ad NVARCHAR(50) NOT NULL,
    Soyad NVARCHAR(50) NOT NULL,
    Eposta VARCHAR(120) NOT NULL UNIQUE,
    Sehir NVARCHAR(50) NOT NULL,
    Bakiye DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (Bakiye >= 0),
    KayitTarihi DATETIME NOT NULL DEFAULT GETDATE()
);

CREATE TABLE dbo.Siparisler (
    SiparisID INT PRIMARY KEY IDENTITY(1,1),
    MusteriID INT NOT NULL,
    SiparisTarihi DATETIME NOT NULL DEFAULT GETDATE(),
    KargoUcreti DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    Durum NVARCHAR(30) NOT NULL DEFAULT N'Tamamlandı',
    CONSTRAINT FK_Siparisler_Musteriler FOREIGN KEY (MusteriID) REFERENCES dbo.Musteriler(MusteriID)
);

CREATE TABLE dbo.SiparisDetay (
    DetayID INT PRIMARY KEY IDENTITY(1,1),
    SiparisID INT NOT NULL,
    UrunID INT NOT NULL,
    Adet INT NOT NULL CHECK (Adet > 0),
    BirimFiyat DECIMAL(10,2) NOT NULL CHECK (BirimFiyat > 0),
    CONSTRAINT FK_SiparisDetay_Siparisler FOREIGN KEY (SiparisID) REFERENCES dbo.Siparisler(SiparisID),
    CONSTRAINT FK_SiparisDetay_Urunler FOREIGN KEY (UrunID) REFERENCES dbo.Urunler(UrunID)
);

CREATE TABLE dbo.UrunFiyatLog (
    LogID INT PRIMARY KEY IDENTITY(1,1),
    UrunID INT NOT NULL,
    EskiFiyat DECIMAL(10,2) NOT NULL,
    YeniFiyat DECIMAL(10,2) NOT NULL,
    DegistirenKullanici NVARCHAR(100) NOT NULL,
    DegismeTarihi DATETIME NOT NULL DEFAULT GETDATE()
);
GO

INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES
    (N'Bilgisayar'), (N'Telefon & Tablet'), (N'Çevre Birimleri'), (N'Ağ Ekipmanları');

INSERT INTO dbo.Urunler (KategoriID, UrunAdi, BirimFiyat, StokMiktari, AktifMi) VALUES
    (1, N'Laptop Pro 16', 45000.00, 150, 1),
    (1, N'Masaüstü İş İstasyonu', 38000.00, 80, 1),
    (2, N'Akıllı Telefon X', 32000.00, 200, 1),
    (2, N'Tablet Air 11', 18500.00, 120, 1),
    (3, N'Mekanik Klavye', 3200.00, 300, 1),
    (3, N'Kablosuz Mouse', 1450.00, 450, 1),
    (3, N'27" 4K Monitör', 12500.00, 90, 1),
    (4, N'Wi-Fi 6 Router', 2800.00, 110, 1),
    (4, N'24 Port Switch', 6400.00, 40, 1),
    (1, N'Eski Model Netbook', 8500.00, 0, 0);

INSERT INTO dbo.Musteriler (Ad, Soyad, Eposta, Sehir, Bakiye) VALUES
    (N'Ali', N'Vural', 'ali.vural@final.edu.tr', N'Ordu', 25000.00),
    (N'Zeynep', N'Güneş', 'zeynep.gunes@final.edu.tr', N'Samsun', 18000.00),
    (N'Mehmet', N'Kaya', 'mehmet.kaya@final.edu.tr', N'Ankara', 9500.00),
    (N'Elif', N'Demir', 'elif.demir@final.edu.tr', N'İstanbul', 42000.00),
    (N'Can', N'Yılmaz', 'can.yilmaz@final.edu.tr', N'Trabzon', 3000.00),
    (N'Ayşe', N'Şahin', 'ayse.sahin@final.edu.tr', N'İzmir', 12500.00);
GO

-- WHILE İLE 10.000 SİPARİŞ + 20.000 DETAY (30.000 SATIR)
SET NOCOUNT ON;
DECLARE @i INT = 1, @SonSiparisID INT, @U1 INT, @U2 INT, @F1 DECIMAL(10,2), @F2 DECIMAL(10,2);

BEGIN TRANSACTION;
WHILE @i <= 10000
BEGIN
    INSERT INTO dbo.Siparisler (MusteriID, SiparisTarihi, KargoUcreti, Durum)
    VALUES (
        ((@i % 6) + 1),
        DATEADD(MINUTE, -(@i * 15), GETDATE()),
        CASE WHEN @i % 3 = 0 THEN 0.00 ELSE 49.90 END,
        CASE WHEN @i % 10 = 0 THEN N'İptal' ELSE N'Tamamlandı' END
    );

    SET @SonSiparisID = SCOPE_IDENTITY();
    SET @U1 = ((@i % 9) + 1);
    SET @U2 = (((@i + 3) % 9) + 1);
    SELECT @F1 = BirimFiyat FROM dbo.Urunler WHERE UrunID = @U1;
    SELECT @F2 = BirimFiyat FROM dbo.Urunler WHERE UrunID = @U2;

    INSERT INTO dbo.SiparisDetay (SiparisID, UrunID, Adet, BirimFiyat)
    VALUES (@SonSiparisID, @U1, ((@i % 3) + 1), @F1),
           (@SonSiparisID, @U2, 1, @F2);

    SET @i = @i + 1;
END;
COMMIT TRANSACTION;
PRINT '✔ 10.000 Sipariş ve 20.000 Sipariş Detayı başarıyla üretildi.';
GO
