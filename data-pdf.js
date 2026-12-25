/* =====================================================================
 * FinalTekrarDB — PDF Birebir Veri Dosyası (32 Sayfa, Değiştirilmemiş)
 * Tüm soru metinleri, konu özetleri, tablolar ve çözümler PDF ile birebirdir.
 * "/sql-ogretmen" açıklamaları sadece ayrı "teacherTip" alanında tutulur.
 * ===================================================================== */

window.DB_SCHEMA = [
  {
    name: "dbo.Kategoriler",
    short: "Kategoriler",
    description: "Ürünlerin bağlı olduğu ana kategoriler (4 başlangıç kaydı).",
    columns: [
      { name: "KategoriID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "KategoriAdi", type: "NVARCHAR(100)", constraints: ["NOT NULL", "UNIQUE"] }
    ]
  },
  {
    name: "dbo.Urunler",
    short: "Urunler",
    description: "Mağaza ürünleri, fiyatları, stokları ve aktiflik durumu (10 başlangıç kaydı).",
    columns: [
      { name: "UrunID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "KategoriID", type: "INT", constraints: ["NOT NULL", "FK → Kategoriler"] },
      { name: "UrunAdi", type: "NVARCHAR(150)", constraints: ["NOT NULL"] },
      { name: "BirimFiyat", type: "DECIMAL(10,2)", constraints: ["NOT NULL", "CHECK (> 0)"] },
      { name: "StokMiktari", type: "INT", constraints: ["NOT NULL", "DEFAULT 0", "CHECK (>= 0)"] },
      { name: "AktifMi", type: "BIT", constraints: ["NOT NULL", "DEFAULT 1"] }
    ]
  },
  {
    name: "dbo.Musteriler",
    short: "Musteriler",
    description: "Müşteri bilgileri, şehir ve bakiye tutarı (6 başlangıç kaydı).",
    columns: [
      { name: "MusteriID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "Ad", type: "NVARCHAR(50)", constraints: ["NOT NULL"] },
      { name: "Soyad", type: "NVARCHAR(50)", constraints: ["NOT NULL"] },
      { name: "Eposta", type: "VARCHAR(120)", constraints: ["NOT NULL", "UNIQUE"] },
      { name: "Sehir", type: "NVARCHAR(50)", constraints: ["NOT NULL"] },
      { name: "Bakiye", type: "DECIMAL(12,2)", constraints: ["NOT NULL", "DEFAULT 0.00", "CHECK (>= 0)"] },
      { name: "KayitTarihi", type: "DATETIME", constraints: ["NOT NULL", "DEFAULT GETDATE()"] }
    ]
  },
  {
    name: "dbo.Siparisler",
    short: "Siparisler",
    description: "Müşteri sipariş başlıkları (WHILE ile 10.000 satır üretilir).",
    columns: [
      { name: "SiparisID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "MusteriID", type: "INT", constraints: ["NOT NULL", "FK → Musteriler"] },
      { name: "SiparisTarihi", type: "DATETIME", constraints: ["NOT NULL", "DEFAULT GETDATE()"] },
      { name: "KargoUcreti", type: "DECIMAL(8,2)", constraints: ["NOT NULL", "DEFAULT 0.00"] },
      { name: "Durum", type: "NVARCHAR(30)", constraints: ["NOT NULL", "DEFAULT N'Tamamlandı'"] }
    ]
  },
  {
    name: "dbo.SiparisDetay",
    short: "SiparisDetay",
    description: "Her siparişteki ürünler ve adetler (WHILE ile 20.000 satır üretilir).",
    columns: [
      { name: "DetayID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "SiparisID", type: "INT", constraints: ["NOT NULL", "FK → Siparisler"] },
      { name: "UrunID", type: "INT", constraints: ["NOT NULL", "FK → Urunler"] },
      { name: "Adet", type: "INT", constraints: ["NOT NULL", "CHECK (> 0)"] },
      { name: "BirimFiyat", type: "DECIMAL(10,2)", constraints: ["NOT NULL", "CHECK (> 0)"] }
    ]
  },
  {
    name: "dbo.UrunFiyatLog",
    short: "UrunFiyatLog",
    description: "Ürün fiyat değişikliklerinin Trigger ile kaydedildiği denetim (audit) tablosu.",
    columns: [
      { name: "LogID", type: "INT", constraints: ["PK", "IDENTITY(1,1)"] },
      { name: "UrunID", type: "INT", constraints: ["NOT NULL"] },
      { name: "EskiFiyat", type: "DECIMAL(10,2)", constraints: ["NOT NULL"] },
      { name: "YeniFiyat", type: "DECIMAL(10,2)", constraints: ["NOT NULL"] },
      { name: "DegistirenKullanici", type: "NVARCHAR(100)", constraints: ["NOT NULL"] },
      { name: "DegismeTarihi", type: "DATETIME", constraints: ["NOT NULL", "DEFAULT GETDATE()"] }
    ]
  }
];

window.SETUP_SECTION = {
  id: "sec-0",
  number: "0",
  title: "FinalTekrarDB Kurulum ve WHILE ile Yığın Veri Scripti (30.000+ Satır)",
  introHtml:
    "Derste tüm konuları tek seferde, birbirini bozmadan uygulayabilmeniz için temiz <code>FinalTekrarDB</code> veritabanı kurgulanmıştır. Scripti SSMS'te tek seferde çalıştırdığınızda 6 tablo, kısıtlar (<code>PK / FK / UNIQUE / CHECK</code>), başlangıç kayıtları ve indeks performans testleri için <strong>10.000 sipariş + 20.000 sipariş detayı</strong> otomatik üretilir.",
  codeTitle: "FinalTekrarDB_Kurulum_ve_Veri.sql (Tüm Laboratuvar Ortamı)",
  sql: `USE master;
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
GO`,
  blankIds: ["SETUP-1", "SETUP-2"]
};

window.PDF_SECTIONS = [
  /* ===================== BÖLÜM 1: STORED PROCEDURE ===================== */
  {
    id: "sec-1",
    number: "1",
    code: "SP",
    title: "Stored Procedure (Saklı Yordamlar)",
    summaryTitle: "Hızlı Konu Özeti",
    summaryBullets: [
      "<strong>Avantajları:</strong> Önceden derlenir (Execution Plan önbelleğe alınır), ağ trafiğini azaltır, SQL Injection'a karşı parametreli koruma sağlar ve iş mantığını merkezileştirir.",
      "<strong>System vs. User Procedure:</strong> <code>sp_</code> önekli sistem prosedürleri SQL Server'a aittir (<code>sp_helpindex</code>). Kendi yazdığımız prosedürlerde performans çakışmasını önlemek için <code>usp_</code> veya anlaşılır bir isim tercih edilir.",
      "<strong>Parametre Türleri:</strong> Giriş (<em>Input</em>), Çıkış (<em>OUTPUT</em>) ve varsayılan değerli parametreler. <code>SET NOCOUNT ON;</code> gereksiz <em>\"(x rows affected)\"</em> ağ mesajlarını engeller."
    ],
    questions: [
      {
        id: "SP-1",
        badge: "SP - Soru 1",
        difficulty: "KOLAY",
        type: "code",
        pages: "5",
        questionHtml:
          "Belirtilen şehre göre müşterileri listeleyen <code>dbo.usp_SehreGoreMusteriler</code> adlı saklı yordamı yazınız ve <code>Ordu</code> şehri için çalıştırınız.",
        solutionTitle: "Çözüm: Temel Parametreli Stored Procedure",
        solutionCode: `CREATE OR ALTER PROCEDURE dbo.usp_SehreGoreMusteriler
    @Sehir NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MusteriID, Ad, Soyad, Eposta, Bakiye
    FROM dbo.Musteriler
    WHERE Sehir = @Sehir
    ORDER BY Ad, Soyad;
END;
GO

EXEC dbo.usp_SehreGoreMusteriler @Sehir = N'Ordu';`,
        teacherTip:
          "<ul><li><strong>CREATE OR ALTER PROCEDURE:</strong> Prosedür yoksa oluşturur, varsa yetkileri bozmadan günceller; sınavda <code>CREATE</code> yerine kullanmak güvenli bir kalıptır.</li><li><strong>@Sehir NVARCHAR(50):</strong> Türkçe karakterleri (İ, Ş, Ğ) korumak için <code>NVARCHAR</code> seçilir ve boyutu tablodaki <code>Musteriler.Sehir</code> kolonuyla aynı tutulur.</li><li><strong>SET NOCOUNT ON:</strong> İstemciye giden gereksiz satır sayısı mesajlarını kapatır.</li><li><strong>Çalışma Sırası:</strong> Önce <code>FROM</code>, sonra <code>WHERE Sehir = @Sehir</code> ile filtreleme, ardından <code>SELECT</code> kolon seçimi ve en son <code>ORDER BY</code> sıralaması çalışır.</li><li><strong>N'Ordu':</strong> Başındaki <code>N</code> öneki değerin Unicode (<code>NVARCHAR</code>) olduğunu garanti eder.</li></ul>"
      },
      {
        id: "SP-2",
        badge: "SP - Soru 2",
        difficulty: "KOLAY",
        type: "theory",
        pages: "6",
        questionHtml:
          "Saklı yordam içinde <code>SET NOCOUNT ON;</code> kullanmanın amacı nedir? Kullanıcı tanımlı prosedür isimlerinde neden <code>sp_</code> öneki önerilmez?",
        solutionHtml:
          "<ul><li><code>SET NOCOUNT ON;</code> : Her <code>INSERT/UPDATE/DELETE</code> sonrasında istemciye gönderilen <em>\"X rows affected\"</em> bilgi paketini kapatarak ağ trafiğini azaltır ve uygulamalarda (C#/ADO.NET) gereksiz performans kaybını önler.</li><li><code>sp_</code> <strong>Öneki:</strong> SQL Server, <code>sp_</code> ile başlayan bir prosedür çağrıldığında önce aktif veritabanına değil, her zaman <code>master</code> veritabanına bakar; bu da ekstra arama maliyeti ve isim çakışması riski doğurur.</li></ul>",
        teacherTip:
          "Günlük hayattan düşün: Her kargo paketinden sonra ayrı ayrı \"1 kutu işlendi\" SMS'i atmak trafiği şişirir — <code>SET NOCOUNT ON;</code> o gereksiz SMS'leri kapatır. <code>sp_</code> ise sanki kendi evindeki bir dosyayı aramak yerine her seferinde önce belediye arşivine (<code>master</code>) gitmek gibidir."
      },
      {
        id: "SP-3",
        badge: "SP - Soru 3",
        difficulty: "ORTA",
        type: "code",
        pages: "7",
        questionHtml:
          "Opsiyonel <code>@KategoriID</code> ve <code>@MinFiyat</code> parametreleri alarak ürünleri filtreleyen (parametre NULL gönderilirse o filtreyi atlayan) <code>dbo.usp_UrunAra</code> yordamını yazınız.",
        solutionTitle: "Çözüm: Varsayılan Değerli (Opsiyonel) Parametreler",
        solutionCode: `CREATE OR ALTER PROCEDURE dbo.usp_UrunAra
    @KategoriID INT = NULL,
    @MinFiyat DECIMAL(10,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT u.UrunID, k.KategoriAdi, u.UrunAdi, u.BirimFiyat, u.StokMiktari
    FROM dbo.Urunler u
    INNER JOIN dbo.Kategoriler k ON u.KategoriID = k.KategoriID
    WHERE (@KategoriID IS NULL OR u.KategoriID = @KategoriID)
      AND (@MinFiyat IS NULL OR u.BirimFiyat >= @MinFiyat)
    ORDER BY u.BirimFiyat DESC;
END;
GO

EXEC dbo.usp_UrunAra @MinFiyat = 10000;`,
        teacherTip:
          "<ul><li><strong>= NULL varsayılan değeri:</strong> Parametre çağrılırken gönderilmezse hata vermek yerine otomatik <code>NULL</code> alır (opsiyonel olur).</li><li><strong>(@Param IS NULL OR Kolon = @Param) kalıbı:</strong> Parametre <code>NULL</code> ise ilk kısım <em>TRUE</em> döner ve o filtre devre dışı kalır. Parantezler kritik! Parantez olmazsa <code>AND</code> önceliklidir ve sorgu mantığı bozulur.</li><li><strong>Sık Hata:</strong> <code>@KategoriID = NULL</code> yazmak yanlıştır! SQL'de NULL karşılaştırması daima <code>IS NULL</code> ile yapılır.</li></ul>"
      },
      {
        id: "SP-4",
        badge: "SP - Soru 4",
        difficulty: "ORTA",
        type: "code",
        pages: "8",
        questionHtml:
          "<code>OUTPUT</code> parametresi kullanarak bir müşterinin toplam sipariş sayısını ve toplam kargo ücretini dışarı döndüren <code>dbo.usp_MusteriOzet</code> yordamını yazınız ve çağırınız.",
        solutionTitle: "Çözüm: OUTPUT Parametresi ile Çoklu Değer Döndürme",
        solutionCode: `CREATE OR ALTER PROCEDURE dbo.usp_MusteriOzet
    @MusteriID INT,
    @SiparisSayisi INT OUTPUT,
    @ToplamKargo DECIMAL(12,2) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        @SiparisSayisi = COUNT(*),
        @ToplamKargo = ISNULL(SUM(KargoUcreti), 0)
    FROM dbo.Siparisler
    WHERE MusteriID = @MusteriID;
END;
GO

DECLARE @Adet INT, @Kargo DECIMAL(12,2);
EXEC dbo.usp_MusteriOzet @MusteriID = 1, @SiparisSayisi = @Adet OUTPUT, @ToplamKargo = @Kargo OUTPUT;
SELECT @Adet AS SiparisSayisi, @Kargo AS ToplamKargo;`,
        teacherTip:
          "<ul><li><strong>Neden OUTPUT?</strong> <code>RETURN</code> sadece tek bir tamsayı (<code>INT</code>) durum kodu döndürür. Birden fazla değeri veya <code>DECIMAL</code> veriyi dışarı taşımak için <code>OUTPUT</code> kullanılır.</li><li><strong>ISNULL(SUM(...), 0):</strong> Müşterinin hiç siparişi yoksa <code>SUM</code> <code>NULL</code> döndürür; <code>ISNULL</code> bunu güvenli şekilde <code>0</code> yapar.</li><li><strong>En Sık Sınav Hatası:</strong> <code>OUTPUT</code> anahtar kelimesini hem prosedürü tanımlarken <strong>hem de <code>EXEC</code> ile çağırırken</strong> yazmak zorundasın! Unutursan değişken hep <code>NULL</code> kalır.</li></ul>"
      },
      {
        id: "SP-5",
        badge: "SP - Soru 5",
        difficulty: "ZOR",
        type: "code",
        pages: "9",
        questionHtml:
          "Yeni bir kategori eklemeye çalışan, ancak aynı isimde kategori zaten varsa özel hata fırlatan (<code>THROW</code>), başarılıysa yeni oluşan <code>KategoriID</code> değerini <code>OUTPUT</code> ile döndüren güvenli <code>dbo.usp_KategoriEkle</code> yordamını <code>TRY...CATCH</code> ile yazınız.",
        solutionTitle: "Çözüm: Hata Kontrollü ve SCOPE_IDENTITY() Destekli Prosedür",
        solutionCode: `CREATE OR ALTER PROCEDURE dbo.usp_KategoriEkle
    @KategoriAdi NVARCHAR(100),
    @YeniID INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NULLIF(LTRIM(RTRIM(@KategoriAdi)), N'') IS NULL
            THROW 50101, N'Kategori adı boş bırakılamaz!', 1;

        IF EXISTS (SELECT 1 FROM dbo.Kategoriler WHERE KategoriAdi = @KategoriAdi)
            THROW 50102, N'Bu kategori adı zaten mevcut!', 1;

        INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (LTRIM(RTRIM(@KategoriAdi)));
        SET @YeniID = SCOPE_IDENTITY();
    END TRY
    BEGIN CATCH
        SET @YeniID = -1;
        THROW; -- Hatayı çağıran uygulamaya da iletir
    END CATCH;
END;
GO`,
        teacherTip:
          "<ul><li><strong>NULLIF(LTRIM(RTRIM(@KategoriAdi)), N''):</strong> Baştaki/sondaki boşlukları siler; geriye sadece boş metin <code>''</code> kaldıysa <code>NULL</code>'a çevirir. Tek satırda hem boşluk hem NULL kontrolü!</li><li><strong>THROW 50101, ..., 1;:</strong> Özel hata numaraları SQL Server'da <strong>50000 ve üzeri</strong> olmalıdır (50000 altı sistem hatalarına ayrılmıştır).</li><li><strong>SCOPE_IDENTITY():</strong> Aynı kapsamda (scope) eklenen son <code>IDENTITY</code> değerini döndürür. Trigger'lardan etkilenebilen <code>@@IDENTITY</code> yerine daima tercih edilir.</li><li><strong>CATCH içinde parametresiz THROW;:</strong> Yakalanan hatayı yutmadan çağıran uygulamaya (C#, API) olduğu gibi yeniden fırlatır.</li></ul>"
      }
    ]
  },

  /* ===================== BÖLÜM 2: UDF ===================== */
  {
    id: "sec-2",
    number: "2",
    code: "UDF",
    title: "User-Defined Functions (Kullanıcı Tanımlı Fonksiyonlar - UDF)",
    summaryTitle: "Hızlı Konu Özeti: Stored Procedure vs. User Function",
    comparisonTable: {
      headers: ["Özellik", "Stored Procedure", "User-Defined Function (UDF)"],
      rows: [
        [
          "<strong>SELECT içinde kullanım</strong>",
          "Hayır (<code>EXEC</code> ile çağrılır)",
          "Evet (<code>SELECT</code>, <code>WHERE</code>, <code>JOIN</code> içinde)"
        ],
        [
          "<strong>Veri değiştirme (DML)</strong>",
          "<code>INSERT / UPDATE / DELETE</code> yapabilir",
          "Tablo verisini değiştiremez (Salt okunur)"
        ],
        [
          "<strong>TRY...CATCH / Transaction</strong>",
          "Kullanılabilir",
          "Kullanılamaz"
        ],
        [
          "<strong>Türleri</strong>",
          "User / System Procedure",
          "<strong>Scalar</strong> (Tek değer), <strong>Inline TVF</strong>, <strong>Multi-Statement TVF</strong>"
        ]
      ]
    },
    questions: [
      {
        id: "UDF-1",
        badge: "UDF - Soru 1",
        difficulty: "KOLAY",
        type: "code",
        pages: "11",
        questionHtml:
          "Verilen bir fiyat için %20 KDV dahil tutarı hesaplayan <code>dbo.fn_KdvliFiyat</code> adlı Scalar Function yazınız ve <code>dbo.Urunler</code> tablosunda kullanınız.",
        solutionTitle: "Çözüm: Scalar UDF",
        solutionCode: `CREATE OR ALTER FUNCTION dbo.fn_KdvliFiyat (@Fiyat DECIMAL(10,2))
RETURNS DECIMAL(12,2)
AS
BEGIN
    RETURN @Fiyat * 1.20;
END;
GO

SELECT UrunAdi, BirimFiyat, dbo.fn_KdvliFiyat(BirimFiyat) AS KdvliTutar
FROM dbo.Urunler;`,
        teacherTip:
          "<ul><li><strong>RETURNS (s'li!) vs RETURN (s'siz!):</strong> Fonksiyon başlığında dönüş <em>tipini</em> söylerken <code>RETURNS DECIMAL(12,2)</code>, gövde içinde <em>değeri</em> döndürürken <code>RETURN ...</code> yazılır.</li><li><strong>Neden DECIMAL(12,2)?</strong> Fiyatı <code>1.20</code> ile çarpınca basamak sayısı artabilir; taşma (overflow) olmaması için dönüş tipi biraz daha geniş seçilir.</li><li><strong>Çağırırken şema öneki şart:</strong> SQL Server'da Scalar Function çağırırken <code>dbo.fn_KdvliFiyat(...)</code> şeklinde şema adı (<code>dbo.</code>) yazılmazsa hata alırsın!</li></ul>"
      },
      {
        id: "UDF-2",
        badge: "UDF - Soru 2",
        difficulty: "KOLAY",
        type: "theory",
        pages: "12",
        questionHtml:
          "Bir User-Defined Function içinde neden <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> ve <code>TRY...CATCH</code> komutları kullanılamaz?",
        solutionHtml:
          "<p>Fonksiyonlar doğrudan <code>SELECT</code> ve <code>WHERE</code> sorgularının içinde satır bazlı hesaplama yapmak üzere tasarlanmıştır; veritabanı durumunda kalıcı değişiklik (<em>side-effect</em>) yapmamaları gerekir. Yan etki riski ve sorgu optimizasyonu güvenliği nedeniyle SQL Server, UDF içinde DML ve Transaction/TRY...CATCH bloklarını yasaklar.</p>",
        teacherTip:
          "Bir hesap makinesinde <code>10 + 5</code> tuşuna bastığında cüzdanından para eksilmesi korkunç olurdu! Fonksiyonlar da sadece hesap yapan \"saf hesap makineleri\" gibidir; tablo verisine dokunmalarına izin verilmez."
      },
      {
        id: "UDF-3",
        badge: "UDF - Soru 3",
        difficulty: "ORTA",
        type: "code",
        pages: "13",
        questionHtml:
          "Girilen <code>@KategoriID</code> değerine ait aktif ürünleri tablo olarak döndüren <code>dbo.fn_KategoriUrunleri</code> adlı Inline Table-Valued Function (ITVF) yazınız.",
        solutionTitle: "Çözüm: Inline Table-Valued Function (Parametreli View Gibi)",
        solutionCode: `CREATE OR ALTER FUNCTION dbo.fn_KategoriUrunleri (@KategoriID INT)
RETURNS TABLE
AS
RETURN (
    SELECT UrunID, UrunAdi, BirimFiyat, StokMiktari
    FROM dbo.Urunler
    WHERE KategoriID = @KategoriID AND AktifMi = 1
);
GO

SELECT * FROM dbo.fn_KategoriUrunleri(1);`,
        teacherTip:
          "<ul><li><strong>BEGIN...END YOK!</strong> Inline TVF'in en belirgin sınav kuralıdır: tek bir <code>RETURN (SELECT ...)</code> ifadesi yazılır, araya <code>BEGIN...END</code> konmaz.</li><li><strong>Nasıl çağrılır?</strong> Tablo döndürdüğü için Scalar UDF gibi kolon listesinde değil, <code>FROM dbo.fn_KategoriUrunleri(1)</code> şeklinde tablo gibi kullanılır.</li><li><strong>Performans Avantajı:</strong> SQL Server bunu \"parametreli View\" gibi ana sorgunun içine gömer ve <code>Urunler</code> indekslerini doğrudan kullanır.</li></ul>"
      },
      {
        id: "UDF-4",
        badge: "UDF - Soru 4",
        difficulty: "ORTA",
        type: "theory",
        pages: "14",
        questionHtml:
          "Inline TVF ile Multi-Statement TVF arasındaki temel fark nedir? Performans açısından büyük tablolarda hangisi tercih edilmelidir ve neden?",
        solutionHtml:
          "<p><strong>Inline TVF</strong> tek bir <code>RETURN (SELECT ...)</code> ifadesi içerir; SQL Server Query Optimizer bu sorguyu ana sorguyla birleştirip (inline eder) indeksleri doğrudan kullanabilir. <strong>Multi-Statement TVF</strong> ise <code>BEGIN...END</code> içinde bir tablo değişkenini (<code>@Tablo</code>) doldurur; bu değişken için istatistik tutulmadığından büyük tablolarda kötü Execution Plan üretebilir. Bu yüzden performans için daima <strong>Inline TVF</strong> tercih edilmelidir.</p>",
        teacherTip:
          "Sınavlarda sık çıkan bir karşılaştırma sorusu! İki anahtar kelimeyi hatırla: <strong>Inline TVF → tek RETURN(SELECT), istatistik var, hızlı</strong>; <strong>Multi-Statement TVF → BEGIN...END + @Tablo, istatistik yok, büyük tabloda yavaş</strong>."
      },
      {
        id: "UDF-5",
        badge: "UDF - Soru 5",
        difficulty: "ZOR",
        type: "code",
        pages: "15–16",
        questionHtml:
          "Her müşterinin toplam harcamasını (iptal olmayan siparişlerden) hesaplayıp 50.000 ₺ üzerini 'VIP', 15.000 ₺ üzerini 'Altın', kalanları 'Standart' olarak sınıflandıran <code>dbo.fn_MusteriSegmentRaporu</code> adlı Multi-Statement TVF yazınız.",
        solutionTitle: "Çözüm: Multi-Statement Table-Valued Function",
        solutionCode: `CREATE OR ALTER FUNCTION dbo.fn_MusteriSegmentRaporu ()
RETURNS @Rapor TABLE (
    MusteriID INT,
    AdSoyad NVARCHAR(101),
    ToplamHarcama DECIMAL(14,2),
    Segment NVARCHAR(20)
)
AS
BEGIN
    INSERT INTO @Rapor (MusteriID, AdSoyad, ToplamHarcama, Segment)
    SELECT
        m.MusteriID,
        m.Ad + N' ' + m.Soyad,
        ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) AS ToplamHarcama,
        CASE
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 50000 THEN N'VIP'
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 15000 THEN N'Altın'
            ELSE N'Standart'
        END
    FROM dbo.Musteriler m
    LEFT JOIN dbo.Siparisler s ON m.MusteriID = s.MusteriID AND s.Durum <> N'İptal'
    LEFT JOIN dbo.SiparisDetay sd ON s.SiparisID = sd.SiparisID
    GROUP BY m.MusteriID, m.Ad, m.Soyad;
    RETURN;
END;
GO

SELECT * FROM dbo.fn_MusteriSegmentRaporu() ORDER BY ToplamHarcama DESC;`,
        teacherTip:
          "<ul><li><strong>RETURNS @Rapor TABLE (...):</strong> Multi-Statement TVF'te dönecek tablonun şeması (kolon adları + tipleri) baştan tanımlanır.</li><li><strong>s.Durum &lt;&gt; N'İptal' neden ON içinde, WHERE içinde değil?</strong> Eğer <code>WHERE</code> içine yazarsan hiç siparişi olmayan müşteriler elenir (<code>LEFT JOIN</code> bozulur)! <code>ON</code> içinde tutarak tüm müşterileri raporda saklarız.</li><li><strong>NVARCHAR(101):</strong> <code>Ad (50) + ' ' (1) + Soyad (50) = 101</code> karakter.</li><li><strong>Sondaki boş RETURN;:</strong> Multi-Statement TVF'in sonunda değer yazmadan sadece <code>RETURN;</code> yazılır.</li></ul>"
      }
    ]
  },

  /* ===================== BÖLÜM 3: INDEX MİMARİSİ ===================== */
  {
    id: "sec-3",
    number: "3",
    code: "IDX",
    title: "Index Mimarisi (Clustered, Non-Clustered, Covering, Composite, Filtered)",
    summaryTitle: "Hızlı Konu Özeti",
    summaryBullets: [
      "<strong>Clustered Index:</strong> Fiziksel veriyi disk üzerinde sıralar. Tablo başına <strong>yalnızca 1 adet</strong> olabilir (PK otomatik oluşturur). Yoksa tablo <strong>Heap</strong> yapıdadır.",
      "<strong>Non-Clustered Index:</strong> Ayrı bir B-Tree fihristidir (yaprakta anahtar + Row Locator tutar). İstenen kolonlar indekste yoksa <strong>Key Lookup</strong> (Random I/O) oluşur.",
      "<strong>Çözüm &amp; Kurallar:</strong> <code>INCLUDE(...)</code> ile Covering Index kurulup Key Lookup sıfırlanır. Bileşik indekste <strong>En Sol Kolon Kuralı</strong> geçerlidir. <code>SARGable</code> yazım (<code>YEAR(Tarih)=2026</code> yerine aralık sorgusu) zorunludur."
    ],
    questions: [
      {
        id: "IDX-1",
        badge: "IDX - Soru 1",
        difficulty: "KOLAY",
        type: "theory",
        pages: "17",
        questionHtml:
          "Bir tabloda en fazla kaç adet Clustered Index bulunabilir? Neden? Hiç Clustered Index olmayan tabloya ne ad verilir?",
        solutionHtml:
          "<p>Bir tabloda en fazla <strong>1 adet Clustered Index</strong> bulunabilir; çünkü verinin disk üzerindeki fiziksel sıralamasını belirler (aynı satırları diske hem ada hem tarihe göre aynı anda dizmek imkânsızdır). Hiç Clustered Index olmayan tabloya <strong>Heap (Yığın)</strong> denir ve aramalar <code>Table Scan</code> olarak yapılır.</p>",
        teacherTip:
          "Bunu bir kütüphane rafı gibi düşün: Kitapları fiziksel olarak aynı anda hem alfabetik hem de yayın yılına göre rafa dizemezsin — tek bir fiziksel sıra (Clustered Index) olur. Rastgele yığılmış kitap kolisine ise <strong>Heap</strong> denir."
      },
      {
        id: "IDX-2",
        badge: "IDX - Soru 2",
        difficulty: "KOLAY",
        type: "theory",
        pages: "18",
        questionHtml:
          "<code>dbo.Siparisler</code> tablosunda son 7 günün siparişlerini ararken Execution Plan'da hangi iki gözlem aracı kullanılır ve <code>logical reads</code> neyi ifade eder?",
        solutionHtml:
          "<p>SSMS'te <strong>Actual Execution Plan (Ctrl + M)</strong> ve <code>SET STATISTICS IO ON;</code> birlikte kullanılır. <code>logical reads</code>, sorgunun RAM (Buffer Pool) üzerinden okuduğu toplam <strong>8 KB Page</strong> sayısını ifade eder; iyi bir indeks bu sayıyı yüzlerden tek hanelere düşürür.</p>",
        teacherTip:
          "Sınavda \"performansı neye bakarak ölçeriz?\" diye sorulduğunda süreye (ms) değil <strong><code>logical reads</code> (okunan 8 KB sayfa sayısı)</strong> değerine bakılır; çünkü süre o anki bilgisayar yüküne göre değişir ama sayfa sayısı sabittir."
      },
      {
        id: "IDX-3",
        badge: "IDX - Soru 3",
        difficulty: "ORTA",
        type: "code",
        pages: "19",
        questionHtml:
          "<code>FinalTekrarDB</code>'de 10.000 satırlı <code>dbo.Siparisler</code> üzerinde çalışan aşağıdaki sorguda oluşan Key Lookup maliyetini sıfırlayacak Covering Index'i yazınız.",
        solutionTitle: "Sorgu + Covering Index Çözümü (INCLUDE)",
        solutionCode: `-- İlgili sorgu:
SELECT SiparisID, MusteriID, KargoUcreti
FROM dbo.Siparisler
WHERE SiparisTarihi >= DATEADD(DAY, -7, GETDATE());

-- Covering Index (MusteriID ve KargoUcreti Leaf seviyesine eklenir -> 0 Key Lookup!):
CREATE NONCLUSTERED INDEX IX_Siparisler_Tarih_Covering
ON dbo.Siparisler (SiparisTarihi ASC)
INCLUDE (MusteriID, KargoUcreti);
GO`,
        teacherTip:
          "<ul><li><strong>Anahtar kolon neden sadece SiparisTarihi?</strong> Çünkü <code>WHERE</code> şartında arama/aralık yapılan kolon <code>SiparisTarihi</code>'dir.</li><li><strong>Neden INCLUDE (MusteriID, KargoUcreti)?</strong> Bu kolonlarda sıralama/arama yapmıyoruz, sadece <code>SELECT</code> ile okuyoruz. <code>INCLUDE</code> içine koymak onları B-Tree yapraklarına taşır ve Clustered Index'e geri gidip <strong>Key Lookup</strong> yapma ihtiyacını sıfırlar.</li><li><strong>SiparisID neden INCLUDE'da yok?</strong> Çünkü Clustered Index (PK) anahtarı olan <code>SiparisID</code> her Non-Clustered Index yaprağında zaten otomatik olarak bulunur!</li></ul>"
      },
      {
        id: "IDX-4",
        badge: "IDX - Soru 4",
        difficulty: "ORTA",
        type: "theory",
        pages: "20",
        questionHtml:
          "<code>CREATE INDEX IX_Test ON dbo.Urunler (KategoriID, BirimFiyat);</code> bileşik indeksi tanımlıyken, <code>WHERE BirimFiyat &gt; 5000</code> sorgusu neden <code>Index Seek</code> yapamaz?",
        solutionHtml:
          "<p><strong>En Sol Kolon Kuralı (Left-Most Prefix Rule):</strong> B-Tree sıralaması önce <code>KategoriID</code>'ye, aynı kategori içinde ise <code>BirimFiyat</code>'a göre dizilir. İlk kolon (<code>KategoriID</code>) filtrede yer almadığı için motor ağaçta hedefe doğrudan atlayamaz ve tüm yaprak sayfaları baştan sona taramak (<code>Index Scan</code>) zorunda kalır.</p>",
        teacherTip:
          "Telefon rehberi örneğini hatırla: Rehber önce <strong>Soyada</strong>, aynı soyadlılar içinde <strong>Ada</strong> göre sıralıdır. Soyadını bilmeden sadece \"adı Ahmet olanları\" bulmak için tüm rehberi baştan sona okuman gerekir (<code>Index Scan</code>)."
      },
      {
        id: "IDX-5",
        badge: "IDX - Soru 5",
        difficulty: "ZOR",
        type: "code",
        pages: "21",
        questionHtml:
          "Aşağıdaki SARGable olmayan sorguyu indeksi kullanacak şekilde yeniden yazınız ve <code>Durum = N'İptal'</code> kayıtları için disk tasarrufu sağlayan bir <strong>Filtered Index</strong> tanımlayınız.",
        solutionTitle: "Çözüm: SARGable Sorgu + Filtered Index",
        solutionCode: `--   YANLIŞ (YEAR() fonksiyonu indeksi öldürür -> Scan):
-- SELECT SiparisID FROM dbo.Siparisler WHERE YEAR(SiparisTarihi) = 2026 AND Durum = N'İptal';

-- ✔ DOĞRU (SARGable tarih aralığı -> Seek):
SELECT SiparisID, MusteriID, SiparisTarihi
FROM dbo.Siparisler
WHERE SiparisTarihi >= '2026-01-01' AND SiparisTarihi < '2027-01-01'
  AND Durum = N'İptal';

-- ✔ FILTERED INDEX (Yalnızca ~%10 olan İptal kayıtlarını indeksler):
CREATE NONCLUSTERED INDEX IX_Siparisler_Iptal_Filtered
ON dbo.Siparisler (SiparisTarihi)
INCLUDE (MusteriID)
WHERE Durum = N'İptal';
GO`,
        teacherTip:
          "<ul><li><strong>SARGable Altın Kuralı:</strong> <code>WHERE</code> içinde kolonun etrafına <code>YEAR()</code>, <code>LEFT()</code>, <code>MONTH()</code> gibi fonksiyon sarmalama! Kolonu çıplak bırak ve aralık (<code>&gt;=</code> ve <code>&lt;</code>) kullan.</li><li><strong>Neden &lt; '2027-01-01'?</strong> <code>BETWEEN '2026-01-01' AND '2026-12-31'</code> yazarsan 31 Aralık saat 14:30 gibi gün içi siparişleri kaçırırsın!</li><li><strong>Filtered Index:</strong> Sonuna eklenen <code>WHERE Durum = N'İptal'</code> sadece %10'luk iptal satırlarını indeksler; diskte 10 kat az yer kaplar ve güncellemeler daha hızlı olur.</li></ul>"
      }
    ]
  },

  /* ===================== BÖLÜM 4: TRIGGERS ===================== */
  {
    id: "sec-4",
    number: "4",
    code: "TRG",
    title: "DML Tetikleyicileri (Triggers: AFTER & INSTEAD OF)",
    summaryTitle: "Hızlı Konu Özeti",
    summaryBullets: [
      "<strong>Sanal Bellek Tabloları:</strong> <code>INSERTED</code> (eklenen veya UPDATE sonrası yeni satırlar) ve <code>DELETED</code> (silinen veya UPDATE öncesi eski satırlar). SQL Server'da ayrı bir <code>UPDATED</code> tablosu yoktur.",
      "<strong>AFTER vs. INSTEAD OF:</strong> <code>AFTER</code> işlem tamamlandıktan sonra çalışır (<code>ROLLBACK</code> yapabilir). <code>INSTEAD OF</code> asıl komutu baypas edip yerine çalışır (Soft-Delete &amp; güncellenemeyen VIEW'lar).",
      "<strong>Altın Kural:</strong> Trigger'lar satır başına değil <strong>komut (Statement) başına</strong> çalışır; toplu işlemlere karşı daima <code>JOIN</code> tabanlı (<strong>Set-Based</strong>) yazılmalıdır."
    ],
    questions: [
      {
        id: "TRG-1",
        badge: "TRG - Soru 1",
        difficulty: "KOLAY",
        type: "theory",
        pages: "22",
        questionHtml:
          "Bir tabloda <code>INSERT</code>, <code>UPDATE</code> ve <code>DELETE</code> işlemleri çalıştığında <code>INSERTED</code> ve <code>DELETED</code> bellek tablolarının hangisi dolu, hangisi boş olur?",
        solutionHtml:
          "<ul><li><strong>INSERT:</strong> <code>INSERTED</code> dolu (yeni satırlar), <code>DELETED</code> boş.</li><li><strong>DELETE:</strong> <code>INSERTED</code> boş, <code>DELETED</code> dolu (silinen satırlar).</li><li><strong>UPDATE:</strong> Her ikisi de dolu (<code>DELETED</code> = eski değer, <code>INSERTED</code> = yeni değer).</li></ul>",
        teacherTip:
          "Sınavlarda mutlaka çıkan tuzak: \"SQL Server'da <code>UPDATED</code> tablosu var mıdır?\" <strong>Hayır!</strong> SQL Server bir güncelleme (<code>UPDATE</code>) işlemini arka planda \"eski satırı sil (<code>DELETED</code>) + yeni satırı ekle (<code>INSERTED</code>)\" gibi modeller."
      },
      {
        id: "TRG-2",
        badge: "TRG - Soru 2",
        difficulty: "KOLAY",
        type: "theory",
        pages: "23",
        questionHtml:
          "Çok tablolu (JOIN içeren) bir <code>VIEW</code> üzerine <code>AFTER</code> trigger mı yoksa <code>INSTEAD OF</code> trigger mı tanımlanabilir?",
        solutionHtml:
          "<p>Yalnızca <code>INSTEAD OF</code> trigger tanımlanabilir. SQL Server, View üzerinde <code>AFTER</code> trigger oluşturulmasına izin vermez.</p>",
        teacherTip:
          "Çünkü çok tablolu bir View'a doğrudan <code>INSERT</code> yapılamaz; <code>AFTER</code> trigger ancak işlem başarılı olduktan sonra çalışabilir. <code>INSTEAD OF</code> ise komutu en baştan yakalayıp yerine kendi yazdığımız çoklu tablo <code>INSERT</code>'lerini çalıştırır."
      },
      {
        id: "TRG-3",
        badge: "TRG - Soru 3",
        difficulty: "ORTA",
        type: "code",
        pages: "24",
        questionHtml:
          "<code>dbo.Urunler</code> tablosunda yalnızca <code>BirimFiyat</code> gerçekten değiştiğinde eski/yeni fiyatı ve kullanıcıyı <code>dbo.UrunFiyatLog</code> tablosuna yazan <code>AFTER UPDATE</code> tetikleyicisini yazınız.",
        solutionTitle: "Çözüm: Audit Log (AFTER UPDATE Trigger)",
        solutionCode: `CREATE OR ALTER TRIGGER dbo.trg_UrunFiyatDenetim
ON dbo.Urunler
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(BirimFiyat)
    BEGIN
        INSERT INTO dbo.UrunFiyatLog (UrunID, EskiFiyat, YeniFiyat, DegistirenKullanici)
        SELECT i.UrunID, d.BirimFiyat, i.BirimFiyat, SUSER_SNAME()
        FROM INSERTED i
        INNER JOIN DELETED d ON i.UrunID = d.UrunID
        WHERE i.BirimFiyat <> d.BirimFiyat;
    END;
END;
GO`,
        teacherTip:
          "<ul><li><strong>IF UPDATE(BirimFiyat) tek başına yetmez!</strong> Çünkü biri <code>SET BirimFiyat = 100</code> çalıştırıp aynı fiyatı (100) yazsa bile <code>IF UPDATE()</code> true döner. Bu yüzden <code>WHERE i.BirimFiyat &lt;&gt; d.BirimFiyat</code> ile gerçek değişimi yakalarız.</li><li><strong>INNER JOIN DELETED d:</strong> Toplu (10 satırlık) güncellemede bile her ürünün eski ve yeni fiyatını doğru eşleştirir (Set-Based).</li><li><strong>SUSER_SNAME():</strong> Değişikliği yapan SQL Server oturum kullanıcı adını otomatik getirir.</li></ul>"
      },
      {
        id: "TRG-4",
        badge: "TRG - Soru 4",
        difficulty: "ORTA",
        type: "code",
        pages: "25",
        questionHtml:
          "<code>dbo.Urunler</code> tablosundan fiziksel silme (<code>DELETE</code>) yapıldığında kaydı silmeyip <code>AktifMi = 0</code> yaparak pasife çeken (Soft-Delete) tetikleyiciyi yazınız.",
        solutionTitle: "Çözüm: Soft-Delete (INSTEAD OF DELETE Trigger)",
        solutionCode: `CREATE OR ALTER TRIGGER dbo.trg_UrunSoftDelete
ON dbo.Urunler
INSTEAD OF DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE u
    SET u.AktifMi = 0
    FROM dbo.Urunler u
    INNER JOIN DELETED d ON u.UrunID = d.UrunID;
END;
GO`,
        teacherTip:
          "<ul><li><strong>Neden INSTEAD OF DELETE?</strong> <code>AFTER DELETE</code> olsaydı satır çoktan silinmiş olurdu ve <code>Urunler</code>'den güncellenecek satır kalmazdı (ayrıca FK hataları patlardı). <code>INSTEAD OF</code> fiziksel silmeyi durdurup yerine <code>UPDATE</code> çalıştırır.</li><li><strong>Neden INNER JOIN DELETED d?</strong> <code>DELETE FROM Urunler WHERE KategoriID = 3</code> gibi tek seferde birden fazla satır silindiğinde tüm silinmek istenen kayıtları pasife çekmek için!</li></ul>"
      },
      {
        id: "TRG-5",
        badge: "TRG - Soru 5",
        difficulty: "ZOR",
        type: "code",
        pages: "26–27",
        questionHtml:
          "<code>dbo.SiparisDetay</code> tablosuna tek seferde birden fazla satır eklendiğinde bile (Set-Based) her ürünün stok yeterliliğini kontrol edip yetersizse tüm işlemi <code>ROLLBACK</code> eden, yeterliyse stokları toplam adet kadar düşen <code>AFTER INSERT</code> tetikleyicisini yazınız.",
        solutionTitle: "Çözüm: Toplu Satış Uyumlu (GROUP BY) Stok Kontrol Trigger'ı",
        solutionCode: `CREATE OR ALTER TRIGGER dbo.trg_SiparisDetay_StokDus
ON dbo.SiparisDetay
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    -- Aynı ürüne ait birden fazla satır geldiyse GROUP BY ile toplam adedi bul!
    ;WITH Satilan AS (
        SELECT UrunID, SUM(Adet) AS ToplamAdet
        FROM INSERTED
        GROUP BY UrunID
    )
    SELECT 1
    FROM dbo.Urunler u
    INNER JOIN Satilan s ON u.UrunID = s.UrunID
    WHERE u.StokMiktari < s.ToplamAdet;

    IF @@ROWCOUNT > 0
    BEGIN
        RAISERROR(N'Yetersiz stok! Tüm sipariş işlemi geri alındı.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END;

    ;WITH Satilan AS (
        SELECT UrunID, SUM(Adet) AS ToplamAdet
        FROM INSERTED
        GROUP BY UrunID
    )
    UPDATE u
    SET u.StokMiktari = u.StokMiktari - s.ToplamAdet
    FROM dbo.Urunler u
    INNER JOIN Satilan s ON u.UrunID = s.UrunID;
END;
GO`,
        teacherTip:
          "<ul><li><strong>Neden CTE (<code>;WITH Satilan</code>) ve <code>GROUP BY UrunID</code>?</strong> Tek bir <code>INSERT</code> içinde aynı üründen 2 ayrı satır (ör. 80 adet + 80 adet) gelebilir. <code>GROUP BY</code> ile <code>SUM(Adet) = 160</code> bulunur; yoksa stok yanlış kontrol edilir ve sadece ilk satır düşülür!</li><li><strong>Noktalı virgül (<code>;WITH</code>):</strong> CTE'den önce önceki ifadenin bittiğini SQL Server'a garanti etmek için kullanılır.</li><li><strong>IF @@ROWCOUNT &gt; 0:</strong> Yukarıdaki kontrol sorgusu en az 1 yetersiz stok satırı bulduysa <code>ROLLBACK TRANSACTION;</code> tüm <code>INSERT</code> işlemini geri alır ve <code>RETURN;</code> ile stok düşme adımına geçilmeden çıkılır.</li></ul>"
      }
    ]
  },

  /* ===================== BÖLÜM 5: TRANSACTION ===================== */
  {
    id: "sec-5",
    number: "5",
    code: "TRN",
    title: "Transaction Mimarisi, ACID, İzolasyon Seviyeleri ve Deadlock",
    summaryTitle: "Hızlı Konu Özeti",
    summaryBullets: [
      "<strong>ACID:</strong> <strong>A</strong>tomicity (Ya hep ya hiç), <strong>C</strong>onsistency (Kısıt &amp; denge), <strong>I</strong>solation (Yalıtım), <strong>D</strong>urability (<code>.ldf</code> WAL kalıcılığı).",
      "<code>XACT_STATE()</code> : <code>1</code> = Commit edilebilir, <code>-1</code> = Ölümcül hata (yalnızca ROLLBACK), <code>0</code> = Açık transaction yok.",
      "<strong>Eşzamanlılık:</strong> Shared (S) okuma kilidi, Exclusive (X) yazma kilidi, <code>UPDLOCK</code> (Race Condition önler). <code>WITH (NOLOCK)</code> Dirty Read riski taşır. Ters sırayla kilitlenen işlemler <strong>Deadlock (Hata 1205)</strong> üretir."
    ],
    questions: [
      {
        id: "TRN-1",
        badge: "TRN - Soru 1",
        difficulty: "KOLAY",
        type: "theory",
        pages: "28",
        questionHtml: "ACID kısaltmasındaki 4 ilkeyi birer cümleyle açıklayınız.",
        solutionHtml:
          "<ul><li><strong>Atomicity:</strong> Tüm adımlar ya hep birlikte tamamlanır ya da hiçbiri yapılmamış gibi geri alınır.</li><li><strong>Consistency:</strong> İşlem öncesi ve sonrası tüm kısıtlar (PK/FK/CHECK) ve bakiye dengesi korunur.</li><li><strong>Isolation:</strong> Eşzamanlı işlemler birbirinin henüz onaylanmamış ara verisini göremez.</li><li><strong>Durability:</strong> <code>COMMIT</code> sonrası elektrik kesilse bile (<code>.ldf</code> Transaction Log ile) veri kalıcıdır.</li></ul>",
        teacherTip:
          "Banka havalesini düşün: Para Ali'den düştü ama Veli'ye gitmediyse <strong>Atomicity</strong> bozulur; toplam para dengesi tutmazsa <strong>Consistency</strong>; başkası transfer sürerken eksik bakiyeyi görürse <strong>Isolation</strong>; onaydan sonra fiş/kayıt kaybolursa <strong>Durability</strong> bozulur."
      },
      {
        id: "TRN-2",
        badge: "TRN - Soru 2",
        difficulty: "KOLAY",
        type: "theory",
        pages: "29",
        questionHtml:
          "<code>CATCH</code> bloğunda doğrudan <code>ROLLBACK TRANSACTION;</code> yazmak yerine neden <code>IF XACT_STATE() &lt;&gt; 0</code> kontrolü yapılır?",
        solutionHtml:
          "<p>Eğer açık bir transaction yoksa (<code>XACT_STATE() = 0</code>), <code>ROLLBACK</code> komutunu çağırmak SQL Server'da kendi başına <em>Error 3903</em> hatası üretir. <code>XACT_STATE() &lt;&gt; 0</code> kontrolü yalnızca aktif (<code>1</code>) veya askıda kalmış (<code>-1</code>) bir işlem varken geri alma yapılmasını güvence altına alır.</p>",
        teacherTip:
          "<code>XACT_STATE()</code> için 3 sayıyı ezberle: <strong>1</strong> = sağlıklı açık (Commit veya Rollback olur), <strong>-1</strong> = bozulmuş/ölümcül hata (sadece Rollback olur), <strong>0</strong> = açık transaction yok (Rollback dersen Error 3903!)."
      },
      {
        id: "TRN-3",
        badge: "TRN - Soru 3",
        difficulty: "ORTA",
        type: "theory",
        pages: "29",
        questionHtml:
          "<strong>Dirty Read (Kirli Okuma)</strong> nedir ve hangi izolasyon seviyesi / ipucu bu anomaliye izin verir? Finansal ekranlarda neden tehlikelidir?",
        solutionHtml:
          "<p><strong>Dirty Read</strong>, başka bir işlemin henüz <code>COMMIT</code> etmediği (geri alma ihtimali olan) geçici veriyi okumaktır. <code>READ UNCOMMITTED</code> (<code>WITH (NOLOCK)</code>) kilitleri yok saydığı için bu anomaliye izin verir. Diğer işlem <code>ROLLBACK</code> yaparsa gerçekte hiç var olmamış bakiye veya sipariş üzerinden yanlış rapor/fatura üretilir.</p>",
        teacherTip:
          "Taslak bir faturayı henüz onaylanmadan müşteriye göndermek gibidir: 1 saniye sonra iptal (<code>ROLLBACK</code>) edilirse elinde hiç var olmamış bir rakam kalır. Bankacılık ve muhasebede <code>NOLOCK</code> bu yüzden yasaktır."
      },
      {
        id: "TRN-4",
        badge: "TRN - Soru 4",
        difficulty: "ORTA",
        type: "theory",
        pages: "30",
        questionHtml:
          "İç içe (Nested) 2 transaction başlatılıp içerideki <code>COMMIT</code>, en dıştaki ise <code>ROLLBACK</code> yapılırsa sonuçta <code>@@TRANCOUNT</code> kaç olur ve içeride yapılan ekleme kalıcı olur mu?",
        solutionHtml:
          "<p>En dıştaki <code>ROLLBACK</code> tüm işlem ağacını iptal eder; <code>@@TRANCOUNT = 0</code> olur ve <strong>içerideki <code>COMMIT</code> edilmiş ekleme dahi tamamen geri alınır.</strong> İçerideki <code>COMMIT</code> sadece sayacı 2'den 1'e düşürür, veriyi diske mühürlemez.</p>",
        teacherTip:
          "Sınavlarda en çok düşüren soru! Akılda tut: <code>BEGIN TRAN</code> sayacı +1 artırır, <code>COMMIT TRAN</code> sadece -1 azaltır (sadece 1→0 olduğunda diske yazar). <code>ROLLBACK TRAN</code> ise sayaç kaç olursa olsun tek seferde <strong>0'a sıfırlar</strong> ve her şeyi siler."
      },
      {
        id: "TRN-5",
        badge: "TRN - Soru 5",
        difficulty: "ZOR",
        type: "code",
        pages: "31–32",
        questionHtml:
          "<code>SET XACT_ABORT ON</code>, <code>WITH (UPDLOCK, ROWLOCK)</code>, <code>TRY...CATCH</code> ve <code>XACT_STATE()</code> kullanarak <code>dbo.Musteriler</code> arasında güvenli bakiye transferi yapan <code>dbo.usp_GuvenliTransfer</code> prosedürünü yazınız ve Deadlock riskini nasıl azalttığınızı açıklayınız.",
        solutionTitle: "Çözüm: Üretim Kalitesinde Güvenli Transfer Prosedürü",
        solutionCode: `CREATE OR ALTER PROCEDURE dbo.usp_GuvenliTransfer
    @GonderenID INT, @AliciID INT, @Tutar DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Tutar <= 0 OR @GonderenID = @AliciID
    BEGIN
        RAISERROR(N'Geçersiz transfer parametresi!', 16, 1);
        RETURN;
    END;

    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @Bakiye DECIMAL(12,2);

        -- Race condition önlemek için satır düzeyinde güncelleme kilidi:
        SELECT @Bakiye = Bakiye
        FROM dbo.Musteriler WITH (UPDLOCK, ROWLOCK)
        WHERE MusteriID = @GonderenID;

        IF @Bakiye IS NULL THROW 51001, N'Gönderen bulunamadı!', 1;
        IF @Bakiye < @Tutar THROW 51002, N'Yetersiz bakiye!', 1;

        UPDATE dbo.Musteriler SET Bakiye = Bakiye - @Tutar WHERE MusteriID = @GonderenID;
        UPDATE dbo.Musteriler SET Bakiye = Bakiye + @Tutar WHERE MusteriID = @AliciID;
        IF @@ROWCOUNT = 0 THROW 51003, N'Alıcı bulunamadı!', 1;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO`,
        solutionExtraHtml:
          "<div class=\"deadlock-note\"><strong>Deadlock Azaltma Notu:</strong> İki kullanıcı aynı anda birbirine (1→2 ve 2→1) transfer yaparsa Deadlock oluşmaması için tüm işlemlerde satırları <strong>artan ID sırasıyla</strong> (önce küçük ID, sonra büyük ID) kilitlemek en güvenli mühendislik desenidir.</div>",
        teacherTip:
          "<ul><li><strong>SET XACT_ABORT ON:</strong> Çalışma zamanı hatası (ör. CHECK ihlali, deadlock) oluşursa açık transaction'ı otomatik geri alınacak (uncommittable) duruma alır.</li><li><strong>WITH (UPDLOCK, ROWLOCK):</strong> Gönderenin bakiyesini okurken sadece o satıra güncelleme kilidi koyar; aynı anda 2 transferin bakiyeyi iki kez harcamasını (<em>Race Condition</em>) engeller.</li><li><strong>IF @@ROWCOUNT = 0:</strong> Alıcı güncellemesi 0 satır etkilediyse alıcı yoktur; <code>THROW 51003</code> ile hata fırlatılır ve gönderenden düşülen para <code>CATCH</code>'teki <code>ROLLBACK</code> ile geri iade edilir.</li></ul>"
      }
    ]
  }
];
