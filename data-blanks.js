/* =====================================================================
 * FinalTekrarDB — Boşluk Doldurma Alıştırma ve Sınav Veri Seti (62 Soru)
 *   - 13 PDF Kod Sorusu (source: "pdf-code", refId matches PDF question ID)
 *   - 12 PDF Teorik Sorusu (source: "pdf-theory", refId matches PDF question ID)
 *   -  2 PDF Kurulum Scripti (source: "pdf-setup")
 *   - 20 Ekstra Final Sınavı Sorusu (source: "extra")
 *   - 15 PDF Orta Odak Sorusu (source: "orta-focus")
 * ===================================================================== */

window.BLANK_EXERCISES = [
  /* ======================= KURULUM SCRIPTİ (2) ======================= */
  {
    id: "SETUP-1",
    source: "pdf-setup",
    topic: "SETUP",
    topicLabel: "0 • Kurulum",
    difficulty: "KOLAY",
    kind: "code",
    title: "Tablo Kısıtları (PK, UNIQUE, CHECK, DEFAULT, FK)",
    promptHtml:
      "<code>FinalTekrarDB</code> içindeki <code>dbo.Urunler</code> ve <code>dbo.Kategoriler</code> tablolarının kısıt (constraint) anahtar kelimelerini doldurunuz.",
    template: `CREATE TABLE dbo.Kategoriler (
    KategoriID INT {{b1}} {{b2}},
    KategoriAdi NVARCHAR(100) NOT NULL {{b3}}
);

CREATE TABLE dbo.Urunler (
    UrunID INT PRIMARY KEY IDENTITY(1,1),
    KategoriID INT NOT NULL,
    UrunAdi NVARCHAR(150) NOT NULL,
    BirimFiyat DECIMAL(10,2) NOT NULL {{b4}} (BirimFiyat > 0),
    StokMiktari INT NOT NULL {{b5}} 0 CHECK (StokMiktari >= 0),
    AktifMi BIT NOT NULL DEFAULT 1,
    {{b6}} FK_Urunler_Kategoriler {{b7}} (KategoriID) {{b8}} dbo.Kategoriler(KategoriID)
);`,
    blanks: {
      b1: {
        display: "PRIMARY KEY",
        answers: ["PRIMARY KEY"],
        hint: "Her satırı benzersiz olarak tanımlayan birincil anahtar kısıtıdır (otomatik Clustered Index oluşturur).",
        level: "normal"
      },
      b2: {
        display: "IDENTITY(1,1)",
        answers: ["IDENTITY(1,1)", "IDENTITY(1, 1)", "IDENTITY"],
        hint: "ID değerinin 1'den başlayıp her yeni satırda 1'er otomatik artmasını sağlar.",
        level: "normal"
      },
      b3: {
        display: "UNIQUE",
        answers: ["UNIQUE"],
        hint: "Aynı isimde iki kategori eklenmesini engelleyen tekillik kısıtıdır.",
        level: "normal"
      },
      b4: {
        display: "CHECK",
        answers: ["CHECK"],
        hint: "BirimFiyat'ın 0'dan büyük olması gibi özel bir kuralı zorunlu tutan kısıt anahtar kelimesidir.",
        level: "normal"
      },
      b5: {
        display: "DEFAULT",
        answers: ["DEFAULT"],
        hint: "INSERT sırasında değer verilmezse atanacak varsayılan değeri belirler.",
        level: "hard"
      },
      b6: {
        display: "CONSTRAINT",
        answers: ["CONSTRAINT"],
        hint: "Adlandırılmış bir kısıt (FK_...) tanımlarken başta yazılan anahtar kelimedir.",
        level: "hard"
      },
      b7: {
        display: "FOREIGN KEY",
        answers: ["FOREIGN KEY"],
        hint: "KategoriID kolonunun başka bir tabloya yabancı anahtar olarak bağlandığını belirtir.",
        level: "normal"
      },
      b8: {
        display: "REFERENCES",
        answers: ["REFERENCES"],
        hint: "Yabancı anahtarın hangi tablo ve kolonu referans aldığını gösterir.",
        level: "normal"
      }
    }
  },
  {
    id: "SETUP-2",
    source: "pdf-setup",
    topic: "SETUP",
    topicLabel: "0 • Kurulum",
    difficulty: "ORTA",
    kind: "code",
    title: "WHILE Döngüsü ile 10.000 Sipariş + 20.000 Detay Üretimi",
    promptHtml:
      "Yığın veri üretim scriptindeki döngü, tarih hesabı, <code>CASE WHEN</code> ve son eklenen ID'yi yakalama boşluklarını doldurunuz.",
    template: `{{b1}};
DECLARE @i INT = 1, @SonSiparisID INT, @U1 INT, @U2 INT, @F1 DECIMAL(10,2), @F2 DECIMAL(10,2);

{{b2}};
{{b3}} @i <= 10000
BEGIN
    INSERT INTO dbo.Siparisler (MusteriID, SiparisTarihi, KargoUcreti, Durum)
    VALUES (
        ((@i % 6) + 1),
        {{b4}}(MINUTE, -(@i * 15), GETDATE()),
        {{b5}} @i % 3 = 0 THEN 0.00 ELSE 49.90 {{b6}},
        CASE WHEN @i % 10 = 0 THEN N'İptal' ELSE N'Tamamlandı' END
    );

    SET @SonSiparisID = {{b7}};
    SET @i = @i + 1;
END;
{{b8}};`,
    blanks: {
      b1: {
        display: "SET NOCOUNT ON",
        answers: ["SET NOCOUNT ON"],
        hint: "30.000 satır eklenirken gereksiz '(1 row affected)' mesajlarını kapatıp scripti hızlandırır.",
        level: "normal"
      },
      b2: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "10.000 INSERT'i tek bir işlemde toplayarak diske yazma (log flush) maliyetini büyük ölçüde azaltır.",
        level: "normal"
      },
      b3: {
        display: "WHILE",
        answers: ["WHILE"],
        hint: "T-SQL'de koşul sağlandığı sürece tekrar eden döngü anahtar kelimesidir.",
        level: "normal"
      },
      b4: {
        display: "DATEADD",
        answers: ["DATEADD"],
        hint: "Bir tarihe belirli bir birim (MINUTE, DAY vb.) eklemek veya çıkarmak için kullanılır.",
        level: "normal"
      },
      b5: {
        display: "CASE WHEN",
        answers: ["CASE WHEN"],
        hint: "SQL içinde koşullu (if/else benzeri) değer üretmek için başlatılan ifadedir.",
        level: "hard"
      },
      b6: {
        display: "END",
        answers: ["END"],
        hint: "CASE ... WHEN ... THEN ... ELSE yapısını kapatan anahtar kelimedir.",
        level: "hard"
      },
      b7: {
        display: "SCOPE_IDENTITY()",
        answers: ["SCOPE_IDENTITY()"],
        hint: "Aynı kapsamda (scope) az önce eklenen son IDENTITY değerini güvenle döndürür.",
        level: "normal"
      },
      b8: {
        display: "COMMIT TRANSACTION",
        answers: ["COMMIT TRANSACTION", "COMMIT TRAN", "COMMIT"],
        hint: "Döngü bittiğinde yapılan tüm eklemeleri kalıcı olarak onaylar.",
        level: "normal"
      }
    }
  },

  /* ======================= PDF KOD SORULARI (13) ======================= */
  {
    id: "SP-1",
    refId: "SP-1",
    source: "pdf-code",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "KOLAY",
    kind: "code",
    title: "SP - Soru 1: Temel Parametreli Stored Procedure",
    promptHtml:
      "Belirtilen şehre göre müşterileri listeleyen <code>dbo.usp_SehreGoreMusteriler</code> adlı saklı yordamı tamamlayınız ve <code>Ordu</code> şehri için çalıştırınız.",
    template: `{{b1}} dbo.usp_SehreGoreMusteriler
    {{b2}} NVARCHAR(50)
{{b3}}
BEGIN
    {{b4}};
    SELECT MusteriID, Ad, Soyad, Eposta, Bakiye
    FROM dbo.Musteriler
    {{b5}} Sehir = @Sehir
    {{b6}} Ad, Soyad;
END;
GO

{{b7}} dbo.usp_SehreGoreMusteriler @Sehir = {{b8}};`,
    blanks: {
      b1: {
        display: "CREATE OR ALTER PROCEDURE",
        answers: ["CREATE OR ALTER PROCEDURE", "CREATE OR ALTER PROC", "CREATE PROCEDURE", "CREATE PROC"],
        hint: "Prosedür yoksa oluşturan, varsa güncelleyen modern T-SQL başlığıdır.",
        level: "normal"
      },
      b2: {
        display: "@Sehir",
        answers: ["@Sehir"],
        hint: "T-SQL'de parametre ve değişken isimleri '@' işareti ile başlar.",
        level: "normal"
      },
      b3: {
        display: "AS",
        answers: ["AS"],
        hint: "Parametre listesi ile prosedür gövdesi (BEGIN...END) arasına yazılan anahtar kelimedir.",
        level: "hard"
      },
      b4: {
        display: "SET NOCOUNT ON",
        answers: ["SET NOCOUNT ON"],
        hint: "İstemciye gereksiz '(x rows affected)' mesajı gitmesini engeller.",
        level: "normal"
      },
      b5: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Satırları şehre göre filtreleyen SQL yan tümcesidir.",
        level: "hard"
      },
      b6: {
        display: "ORDER BY",
        answers: ["ORDER BY"],
        hint: "Sonucu ad ve soyada göre sıralayan yan tümcedir.",
        level: "normal"
      },
      b7: {
        display: "EXEC",
        answers: ["EXEC", "EXECUTE"],
        hint: "Stored Procedure çağırmak için kullanılan komuttur (SELECT içinde çağrılamaz).",
        level: "normal"
      },
      b8: {
        display: "N'Ordu'",
        answers: ["N'Ordu'", "'Ordu'"],
        hint: "Unicode (NVARCHAR) metin literal'i başına N öneki konarak yazılır.",
        level: "normal"
      }
    }
  },
  {
    id: "SP-3",
    refId: "SP-3",
    source: "pdf-code",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "SP - Soru 3: Opsiyonel (Varsayılan Değerli) Parametreler",
    promptHtml:
      "Parametre <code>NULL</code> gönderilirse ilgili filtreyi atlayan <code>dbo.usp_UrunAra</code> prosedüründeki boşlukları doldurunuz.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_UrunAra
    @KategoriID INT {{b1}},
    @MinFiyat DECIMAL(10,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT u.UrunID, k.KategoriAdi, u.UrunAdi, u.BirimFiyat, u.StokMiktari
    FROM dbo.Urunler u
    {{b2}} dbo.Kategoriler k {{b3}} u.KategoriID = k.KategoriID
    WHERE (@KategoriID {{b4}} OR u.KategoriID = @KategoriID)
      AND (@MinFiyat IS NULL {{b5}} u.BirimFiyat {{b6}} @MinFiyat)
    ORDER BY u.BirimFiyat {{b7}};
END;
GO

EXEC dbo.usp_UrunAra {{b8}};`,
    blanks: {
      b1: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "Parametreyi opsiyonel (varsayılan değerli) yapmak için tipin yanına varsayılan değer atanır.",
        level: "normal"
      },
      b2: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Ürünleri bağlı oldukları kategori adıyla eşleştirmek için kullanılır.",
        level: "normal"
      },
      b3: {
        display: "ON",
        answers: ["ON"],
        hint: "JOIN işleminde iki tablonun hangi kolondan eşleşeceğini belirtir.",
        level: "hard"
      },
      b4: {
        display: "IS NULL",
        answers: ["IS NULL"],
        hint: "SQL'de NULL kontrolü '=' ile değil bu iki kelimelik operatörle yapılır.",
        level: "normal"
      },
      b5: {
        display: "OR",
        answers: ["OR"],
        hint: "Parametre NULL ise veya koşul sağlanıyorsa satırı geçirmek için 'veya' bağlacı kullanılır.",
        level: "normal"
      },
      b6: {
        display: ">=",
        answers: [">="],
        hint: "Minimum fiyat filtresi olduğu için ürün fiyatı @MinFiyat değerine büyük veya eşit olmalıdır.",
        level: "hard"
      },
      b7: {
        display: "DESC",
        answers: ["DESC"],
        hint: "Fiyatları en pahalıdan en ucuza (azalan) sıralar.",
        level: "normal"
      },
      b8: {
        display: "@MinFiyat = 10000",
        answers: ["@MinFiyat = 10000", "@MinFiyat=10000"],
        hint: "Sadece ikinci parametreyi adlandırılmış (named) olarak geçirerek çağırırız.",
        level: "normal"
      }
    }
  },
  {
    id: "SP-4",
    refId: "SP-4",
    source: "pdf-code",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "SP - Soru 4: OUTPUT Parametresi ile Çoklu Değer Döndürme",
    promptHtml:
      "Bir müşterinin toplam sipariş sayısını ve toplam kargo ücretini dışarı döndüren <code>dbo.usp_MusteriOzet</code> prosedürünü ve çağrısını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_MusteriOzet
    @MusteriID INT,
    @SiparisSayisi INT {{b1}},
    @ToplamKargo DECIMAL(12,2) {{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        @SiparisSayisi = {{b3}},
        @ToplamKargo = {{b4}}(SUM(KargoUcreti), 0)
    FROM dbo.Siparisler
    WHERE MusteriID = @MusteriID;
END;
GO

{{b5}} @Adet INT, @Kargo DECIMAL(12,2);
EXEC dbo.usp_MusteriOzet @MusteriID = 1, @SiparisSayisi = @Adet {{b6}}, @ToplamKargo = @Kargo {{b7}};
SELECT @Adet AS SiparisSayisi, @Kargo AS ToplamKargo;`,
    blanks: {
      b1: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Parametrenin dışarıya değer döndüreceğini belirtir.",
        level: "normal"
      },
      b2: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "İkinci çıkış parametresi için de OUTPUT anahtar kelimesi yazılmalıdır.",
        level: "hard"
      },
      b3: {
        display: "COUNT(*)",
        answers: ["COUNT(*)"],
        hint: "Müşterinin toplam satır (sipariş) sayısını hesaplar.",
        level: "normal"
      },
      b4: {
        display: "ISNULL",
        answers: ["ISNULL", "COALESCE"],
        hint: "Hiç sipariş yoksa SUM() sonucu NULL döner; bunu 0'a çeviren fonksiyondur.",
        level: "normal"
      },
      b5: {
        display: "DECLARE",
        answers: ["DECLARE"],
        hint: "Dışarıdan dönen OUTPUT değerlerini yakalamak için yerel değişken tanımlama komutudur.",
        level: "normal"
      },
      b6: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Çağrı (EXEC) sırasında da OUTPUT yazılmazsa değişken hep NULL kalır!",
        level: "normal"
      },
      b7: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Her çıkış parametresi için EXEC satırında OUTPUT tekrar edilmelidir.",
        level: "hard"
      }
    }
  },
  {
    id: "SP-5",
    refId: "SP-5",
    source: "pdf-code",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ZOR",
    kind: "code",
    title: "SP - Soru 5: TRY...CATCH, THROW ve SCOPE_IDENTITY()",
    promptHtml:
      "Aynı isimde kategori varsa özel hata fırlatan, başarılıysa yeni <code>KategoriID</code> döndüren <code>dbo.usp_KategoriEkle</code> prosedürünü tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_KategoriEkle
    @KategoriAdi NVARCHAR(100),
    @YeniID INT {{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    {{b2}}
        IF {{b3}}(LTRIM(RTRIM(@KategoriAdi)), N'') IS NULL
            {{b4}} 50101, N'Kategori adı boş bırakılamaz!', 1;

        IF {{b5}} (SELECT 1 FROM dbo.Kategoriler WHERE KategoriAdi = @KategoriAdi)
            THROW 50102, N'Bu kategori adı zaten mevcut!', 1;

        INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (LTRIM(RTRIM(@KategoriAdi)));
        SET @YeniID = {{b6}};
    END TRY
    {{b7}}
        SET @YeniID = -1;
        {{b8}}; -- Hatayı çağıran uygulamaya da iletir
    END CATCH;
END;
GO`,
    blanks: {
      b1: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Yeni oluşan ID değerini çağıran tarafa geri döndüren parametre işaretidir.",
        level: "hard"
      },
      b2: {
        display: "BEGIN TRY",
        answers: ["BEGIN TRY"],
        hint: "Hata oluşturabilecek kodların içine alındığı blok başlangıcıdır.",
        level: "normal"
      },
      b3: {
        display: "NULLIF",
        answers: ["NULLIF"],
        hint: "İki ifade eşitse NULL döndürür; burada boş metni ('') NULL'a çevirir.",
        level: "normal"
      },
      b4: {
        display: "THROW",
        answers: ["THROW"],
        hint: "50000+ hata numarasıyla özel hata fırlatan modern T-SQL komutudur.",
        level: "normal"
      },
      b5: {
        display: "EXISTS",
        answers: ["EXISTS"],
        hint: "Alt sorgunun en az bir satır döndürüp döndürmediğini hızlıca kontrol eder.",
        level: "normal"
      },
      b6: {
        display: "SCOPE_IDENTITY()",
        answers: ["SCOPE_IDENTITY()"],
        hint: "Aynı kapsamda (trigger'lardan etkilenmeden) son eklenen IDENTITY değerini verir.",
        level: "normal"
      },
      b7: {
        display: "BEGIN CATCH",
        answers: ["BEGIN CATCH"],
        hint: "TRY bloğunda hata çıktığında çalışacak yakalama bloğudur.",
        level: "normal"
      },
      b8: {
        display: "THROW",
        answers: ["THROW"],
        hint: "CATCH içinde parametresiz kullanıldığında yakalanan hatayı üst katmana yeniden fırlatır.",
        level: "hard"
      }
    }
  },
  {
    id: "UDF-1",
    refId: "UDF-1",
    source: "pdf-code",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "KOLAY",
    kind: "code",
    title: "UDF - Soru 1: Scalar Function (%20 KDV Hesabı)",
    promptHtml:
      "Verilen fiyat için %20 KDV dahil tutarı döndüren <code>dbo.fn_KdvliFiyat</code> Scalar Function'ını tamamlayınız ve çağırınız.",
    template: `{{b1}} dbo.fn_KdvliFiyat (@Fiyat DECIMAL(10,2))
{{b2}} DECIMAL(12,2)
AS
BEGIN
    {{b3}} @Fiyat * {{b4}};
END;
GO

SELECT UrunAdi, BirimFiyat, {{b5}}(BirimFiyat) AS KdvliTutar
{{b6}} dbo.Urunler;`,
    blanks: {
      b1: {
        display: "CREATE OR ALTER FUNCTION",
        answers: ["CREATE OR ALTER FUNCTION", "CREATE FUNCTION"],
        hint: "Kullanıcı tanımlı fonksiyon oluşturmak/güncellemek için kullanılır.",
        level: "normal"
      },
      b2: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Dikkat: Başlıkta dönüş TİPİNİ bildirirken sonunda 'S' olan bu kelime yazılır!",
        level: "normal"
      },
      b3: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Gövde içinde hesaplanan DEĞERİ döndürürken 'S' olmadan yazılır.",
        level: "normal"
      },
      b4: {
        display: "1.20",
        answers: ["1.20", "1.2"],
        hint: "%20 KDV dahil tutarı bulmak için fiyatın çarpıldığı katsayıdır.",
        level: "hard"
      },
      b5: {
        display: "dbo.fn_KdvliFiyat",
        answers: ["dbo.fn_KdvliFiyat"],
        hint: "SQL Server'da Scalar UDF çağırırken şema adı (dbo.) yazmak zorunludur!",
        level: "normal"
      },
      b6: {
        display: "FROM",
        answers: ["FROM"],
        hint: "Verinin hangi tablodan okunacağını belirten yan tümcedir.",
        level: "hard"
      }
    }
  },
  {
    id: "UDF-3",
    refId: "UDF-3",
    source: "pdf-code",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "code",
    title: "UDF - Soru 3: Inline Table-Valued Function (ITVF)",
    promptHtml:
      "Girilen <code>@KategoriID</code> değerine ait aktif ürünleri tablo olarak döndüren <code>dbo.fn_KategoriUrunleri</code> fonksiyonunu tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_KategoriUrunleri (@KategoriID INT)
{{b1}} {{b2}}
AS
{{b3}} (
    SELECT UrunID, UrunAdi, BirimFiyat, StokMiktari
    FROM dbo.Urunler
    WHERE KategoriID = @KategoriID {{b4}} AktifMi = {{b5}}
);
GO

SELECT * {{b6}} dbo.fn_KategoriUrunleri(1);`,
    blanks: {
      b1: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Fonksiyonun dönüş tipini bildiren anahtar kelimedir (sonunda S var).",
        level: "hard"
      },
      b2: {
        display: "TABLE",
        answers: ["TABLE"],
        hint: "Inline TVF'te kolon listesi yazmadan sadece bu dönüş tipi belirtilir.",
        level: "normal"
      },
      b3: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Inline TVF'te BEGIN...END yoktur; doğrudan tek bir RETURN (SELECT ...) yazılır.",
        level: "normal"
      },
      b4: {
        display: "AND",
        answers: ["AND"],
        hint: "Hem kategori eşleşmeli hem de ürün aktif olmalıdır.",
        level: "normal"
      },
      b5: {
        display: "1",
        answers: ["1"],
        hint: "BIT tipinde aktif (true) değeri 1 ile gösterilir.",
        level: "hard"
      },
      b6: {
        display: "FROM",
        answers: ["FROM"],
        hint: "Tablo döndüren fonksiyonlar (TVF) kolon listesinde değil FROM sonrasında tablo gibi çağrılır.",
        level: "normal"
      }
    }
  },
  {
    id: "UDF-5",
    refId: "UDF-5",
    source: "pdf-code",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ZOR",
    kind: "code",
    title: "UDF - Soru 5: Multi-Statement Table-Valued Function",
    promptHtml:
      "Müşteri harcama segment raporunu döndüren <code>dbo.fn_MusteriSegmentRaporu</code> Multi-Statement TVF'ini tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_MusteriSegmentRaporu ()
{{b1}} @Rapor TABLE (
    MusteriID INT,
    AdSoyad NVARCHAR(101),
    ToplamHarcama DECIMAL(14,2),
    Segment NVARCHAR(20)
)
AS
BEGIN
    {{b2}} @Rapor (MusteriID, AdSoyad, ToplamHarcama, Segment)
    SELECT
        m.MusteriID,
        m.Ad + N' ' + m.Soyad,
        ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) AS ToplamHarcama,
        {{b3}}
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 50000 THEN N'VIP'
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 15000 THEN N'Altın'
            {{b4}} N'Standart'
        {{b5}}
    FROM dbo.Musteriler m
    {{b6}} dbo.Siparisler s ON m.MusteriID = s.MusteriID AND s.Durum {{b7}} N'İptal'
    LEFT JOIN dbo.SiparisDetay sd ON s.SiparisID = sd.SiparisID
    GROUP BY m.MusteriID, m.Ad, m.Soyad;
    {{b8}};
END;
GO

SELECT * FROM dbo.fn_MusteriSegmentRaporu() ORDER BY ToplamHarcama DESC;`,
    blanks: {
      b1: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Multi-Statement TVF'te tablo değişkeninin şemasını başlatmak için RETURNS kullanılır.",
        level: "hard"
      },
      b2: {
        display: "INSERT INTO",
        answers: ["INSERT INTO"],
        hint: "SELECT sonucunu tanımladığımız @Rapor tablo değişkenine doldurur.",
        level: "normal"
      },
      b3: {
        display: "CASE",
        answers: ["CASE"],
        hint: "Harcama tutarına göre 'VIP' / 'Altın' / 'Standart' sınıfı seçen koşullu yapı.",
        level: "normal"
      },
      b4: {
        display: "ELSE",
        answers: ["ELSE"],
        hint: "Hiçbir WHEN şartına uymayan (15.000 altı) müşteriler için varsayılan dal.",
        level: "hard"
      },
      b5: {
        display: "END",
        answers: ["END"],
        hint: "CASE ifadesini kapatan anahtar kelime.",
        level: "hard"
      },
      b6: {
        display: "LEFT JOIN",
        answers: ["LEFT JOIN", "LEFT OUTER JOIN"],
        hint: "Hiç siparişi olmayan müşterilerin de raporda 0 ₺ olarak görünmesi için gereklidir.",
        level: "normal"
      },
      b7: {
        display: "<>",
        answers: ["<>", "!="],
        hint: "İptal olan siparişleri hariç tutmak için kullanılan 'eşit değildir' operatörü.",
        level: "normal"
      },
      b8: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Multi-Statement TVF sonunda tablo değişkenini geri göndermek için tek başına RETURN; yazılır.",
        level: "normal"
      }
    }
  },
  {
    id: "IDX-3",
    refId: "IDX-3",
    source: "pdf-code",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "code",
    title: "IDX - Soru 3: Covering Index (INCLUDE ile 0 Key Lookup)",
    promptHtml:
      "Verilen son 7 gün sipariş sorgusunda Key Lookup maliyetini sıfırlayacak Covering Index tanımını tamamlayınız.",
    template: `-- İlgili sorgu:
SELECT SiparisID, MusteriID, KargoUcreti
FROM dbo.Siparisler
WHERE SiparisTarihi >= {{b1}}(DAY, -7, GETDATE());

-- Covering Index (MusteriID ve KargoUcreti Leaf seviyesine eklenir -> 0 Key Lookup!):
CREATE {{b2}} INDEX IX_Siparisler_Tarih_Covering
{{b3}} dbo.Siparisler ({{b4}} {{b5}})
{{b6}} ({{b7}});
GO`,
    blanks: {
      b1: {
        display: "DATEADD",
        answers: ["DATEADD"],
        hint: "Bugünün tarihinden 7 gün geriye gitmek için kullanılan tarih fonksiyonu.",
        level: "normal"
      },
      b2: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "Tabloda PK zaten Clustered Index olduğu için yeni indeks bu tipte tanımlanır.",
        level: "normal"
      },
      b3: {
        display: "ON",
        answers: ["ON"],
        hint: "İndeksin hangi tablo üzerinde kurulacağını belirten anahtar kelimedir.",
        level: "hard"
      },
      b4: {
        display: "SiparisTarihi",
        answers: ["SiparisTarihi"],
        hint: "WHERE şartında filtrelenen kolon indeksin anahtar (key) kolonu olur.",
        level: "normal"
      },
      b5: {
        display: "ASC",
        answers: ["ASC"],
        hint: "Varsayılan artan sıralama yönüdür.",
        level: "hard"
      },
      b6: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Sadece SELECT ile okunan kolonları B-Tree yaprak seviyesine ekleyip Key Lookup'ı sıfırlar.",
        level: "normal"
      },
      b7: {
        display: "MusteriID, KargoUcreti",
        answers: ["MusteriID, KargoUcreti", "MusteriID,KargoUcreti", "KargoUcreti, MusteriID", "KargoUcreti,MusteriID"],
        hint: "SELECT listesinde olup anahtarda yer almayan kolonlar (SiparisID PK olduğu için zaten yapraktadır!).",
        level: "normal"
      }
    }
  },
  {
    id: "IDX-5",
    refId: "IDX-5",
    source: "pdf-code",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ZOR",
    kind: "code",
    title: "IDX - Soru 5: SARGable Sorgu + Filtered Index",
    promptHtml:
      "<code>YEAR(SiparisTarihi) = 2026</code> sorgusunu SARGable hale getiriniz ve yalnızca <code>İptal</code> kayıtlarını kapsayan Filtered Index'i yazınız.",
    template: `-- ✔ DOĞRU (SARGable tarih aralığı -> Seek):
SELECT SiparisID, MusteriID, SiparisTarihi
FROM dbo.Siparisler
WHERE SiparisTarihi {{b1}} '2026-01-01' AND SiparisTarihi {{b2}} '2027-01-01'
  AND Durum = N'İptal';

-- ✔ FILTERED INDEX (Yalnızca ~%10 olan İptal kayıtlarını indeksler):
CREATE {{b3}} INDEX IX_Siparisler_Iptal_Filtered
ON dbo.Siparisler ({{b4}})
{{b5}} (MusteriID)
{{b6}} Durum = {{b7}};
GO`,
    blanks: {
      b1: {
        display: ">=",
        answers: [">="],
        hint: "2026 yılının ilk anını (dahil) yakalamak için kullanılan operatör.",
        level: "normal"
      },
      b2: {
        display: "<",
        answers: ["<"],
        hint: "2026'nın son günündeki saatli kayıtları kaçırmamak için 2027-01-01'den KESİN küçük seçilir.",
        level: "normal"
      },
      b3: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "Filtered Index her zaman Non-Clustered Index olmak zorundadır.",
        level: "normal"
      },
      b4: {
        display: "SiparisTarihi",
        answers: ["SiparisTarihi"],
        hint: "Aralık araması yapılan anahtar kolondur.",
        level: "normal"
      },
      b5: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Key Lookup oluşmaması için MusteriID yaprak seviyesine eklenir.",
        level: "hard"
      },
      b6: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Bir indeksi Filtered Index yapan, indeksin sonuna eklenen filtre yan tümcesidir.",
        level: "normal"
      },
      b7: {
        display: "N'İptal'",
        answers: ["N'İptal'", "N'Iptal'"],
        hint: "Sadece iptal durumundaki (%10) satırları indekse dahil etmek için koşul değeridir.",
        level: "normal"
      }
    }
  },
  {
    id: "TRG-3",
    refId: "TRG-3",
    source: "pdf-code",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "TRG - Soru 3: Audit Log (AFTER UPDATE Trigger)",
    promptHtml:
      "<code>BirimFiyat</code> gerçekten değiştiğinde eski/yeni fiyatı ve kullanıcıyı <code>dbo.UrunFiyatLog</code> tablosuna kaydeden tetikleyiciyi doldurunuz.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_UrunFiyatDenetim
ON dbo.Urunler
{{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF {{b2}}(BirimFiyat)
    BEGIN
        INSERT INTO dbo.UrunFiyatLog (UrunID, EskiFiyat, YeniFiyat, DegistirenKullanici)
        SELECT i.UrunID, {{b3}}, {{b4}}, {{b5}}
        FROM {{b6}} i
        INNER JOIN {{b7}} d ON i.UrunID = d.UrunID
        WHERE i.BirimFiyat {{b8}} d.BirimFiyat;
    END;
END;
GO`,
    blanks: {
      b1: {
        display: "AFTER UPDATE",
        answers: ["AFTER UPDATE", "FOR UPDATE"],
        hint: "Güncelleme tamamlandıktan sonra çalışacak tetikleyici zamanlaması ve olayıdır.",
        level: "normal"
      },
      b2: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "BirimFiyat kolonuna UPDATE sorgusunda dokunulup dokunulmadığını kontrol eden fonksiyondur.",
        level: "normal"
      },
      b3: {
        display: "d.BirimFiyat",
        answers: ["d.BirimFiyat"],
        hint: "Eski fiyat DELETED (d) sanal tablosunda tutulur!",
        level: "normal"
      },
      b4: {
        display: "i.BirimFiyat",
        answers: ["i.BirimFiyat"],
        hint: "Yeni fiyat INSERTED (i) sanal tablosunda tutulur!",
        level: "normal"
      },
      b5: {
        display: "SUSER_SNAME()",
        answers: ["SUSER_SNAME()", "SYSTEM_USER"],
        hint: "İşlemi yapan SQL Server oturum kullanıcı adını döndüren sistem fonksiyonudur.",
        level: "normal"
      },
      b6: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "UPDATE sonrasında yeni satırları tutan sanal bellek tablosudur.",
        level: "hard"
      },
      b7: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "UPDATE öncesinde eski satırları tutan sanal bellek tablosudur.",
        level: "hard"
      },
      b8: {
        display: "<>",
        answers: ["<>", "!="],
        hint: "Aynı değerle güncellenen satırları loglamamak için eski ve yeni fiyatın farklı olduğu kontrol edilir.",
        level: "normal"
      }
    }
  },
  {
    id: "TRG-4",
    refId: "TRG-4",
    source: "pdf-code",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "TRG - Soru 4: Soft-Delete (INSTEAD OF DELETE Trigger)",
    promptHtml:
      "<code>dbo.Urunler</code> tablosundan fiziksel silme yapıldığında kaydı pasife çeken (<code>AktifMi = 0</code>) tetikleyiciyi tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_UrunSoftDelete
{{b1}} dbo.Urunler
{{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    {{b3}} u
    SET u.AktifMi = {{b4}}
    FROM dbo.Urunler u
    {{b5}} {{b6}} d ON u.UrunID = d.UrunID;
END;
GO`,
    blanks: {
      b1: {
        display: "ON",
        answers: ["ON"],
        hint: "Trigger'ın hangi tablo üzerine tanımlanacağını belirtir.",
        level: "hard"
      },
      b2: {
        display: "INSTEAD OF DELETE",
        answers: ["INSTEAD OF DELETE"],
        hint: "Fiziksel silme komutunu baypas edip yerine bizim kodumuzu çalıştırır.",
        level: "normal"
      },
      b3: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "Silmek yerine kaydın durumunu güncellemek için kullanılır.",
        level: "normal"
      },
      b4: {
        display: "0",
        answers: ["0"],
        hint: "BIT kolonda pasif durumu 0 ile ifade edilir.",
        level: "hard"
      },
      b5: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Toplu DELETE işleminde tüm silinmek istenen satırları yakalamak için Set-Based eşleştirme yapılır.",
        level: "normal"
      },
      b6: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "DELETE işleminde silinmek istenen satırlar bu sanal tabloda tutulur.",
        level: "normal"
      }
    }
  },
  {
    id: "TRG-5",
    refId: "TRG-5",
    source: "pdf-code",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ZOR",
    kind: "code",
    title: "TRG - Soru 5: Toplu Satış Uyumlu (GROUP BY) Stok Kontrol Trigger'ı",
    promptHtml:
      "Aynı ürüne ait birden fazla satır eklense bile stok kontrolü yapıp yetersizse işlemi geri alan <code>dbo.trg_SiparisDetay_StokDus</code> tetikleyicisini tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_SiparisDetay_StokDus
ON dbo.SiparisDetay
{{b1}}
AS
BEGIN
    SET NOCOUNT ON;

    {{b2}} Satilan AS (
        SELECT UrunID, {{b3}}(Adet) AS ToplamAdet
        FROM {{b4}}
        {{b5}} UrunID
    )
    SELECT 1
    FROM dbo.Urunler u
    INNER JOIN Satilan s ON u.UrunID = s.UrunID
    WHERE u.StokMiktari < s.ToplamAdet;

    IF {{b6}} > 0
    BEGIN
        {{b7}}(N'Yetersiz stok! Tüm sipariş işlemi geri alındı.', 16, 1);
        {{b8}};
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
    blanks: {
      b1: {
        display: "AFTER INSERT",
        answers: ["AFTER INSERT", "FOR INSERT"],
        hint: "Yeni sipariş detayı eklendikten sonra çalışıp gerekirse ROLLBACK yapabilen tetikleyicidir.",
        level: "normal"
      },
      b2: {
        display: ";WITH",
        answers: [";WITH", "WITH"],
        hint: "CTE (Common Table Expression) başlatan anahtar kelimedir; öncesindeki noktalı virgül güvenli kullanım sağlar.",
        level: "hard"
      },
      b3: {
        display: "SUM",
        answers: ["SUM"],
        hint: "Aynı üründen birden fazla satır geldiyse toplam satış adedini bulur.",
        level: "normal"
      },
      b4: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "INSERT ile yeni eklenen satırlar bu sanal tabloda yer alır.",
        level: "normal"
      },
      b5: {
        display: "GROUP BY",
        answers: ["GROUP BY"],
        hint: "Toplam adedi ürün bazında hesaplamak için gruplama yan tümcesidir.",
        level: "normal"
      },
      b6: {
        display: "@@ROWCOUNT",
        answers: ["@@ROWCOUNT"],
        hint: "Yukarıdaki SELECT sorgusunun etkilediği/döndürdüğü satır sayısını verir.",
        level: "normal"
      },
      b7: {
        display: "RAISERROR",
        answers: ["RAISERROR"],
        hint: "Mesaj, severity (16) ve state (1) parametreleriyle hata bildirimi yapan klasik T-SQL komutu.",
        level: "hard"
      },
      b8: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN", "ROLLBACK"],
        hint: "Stok yetersizse tetikleyiciyi ateşleyen INSERT işleminin tamamını geri alır.",
        level: "normal"
      }
    }
  },
  {
    id: "TRN-5",
    refId: "TRN-5",
    source: "pdf-code",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ZOR",
    kind: "code",
    title: "TRN - Soru 5: Güvenli Bakiye Transferi (UPDLOCK & XACT_STATE)",
    promptHtml:
      "<code>dbo.Musteriler</code> arasında Race Condition korumalı ve tam hata kontrollü <code>dbo.usp_GuvenliTransfer</code> prosedürünü tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_GuvenliTransfer
    @GonderenID INT, @AliciID INT, @Tutar DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    {{b1}};

    IF @Tutar <= 0 OR @GonderenID = @AliciID
    BEGIN
        RAISERROR(N'Geçersiz transfer parametresi!', 16, 1);
        RETURN;
    END;

    BEGIN TRY
        {{b2}};
        DECLARE @Bakiye DECIMAL(12,2);

        -- Race condition önlemek için satır düzeyinde güncelleme kilidi:
        SELECT @Bakiye = Bakiye
        FROM dbo.Musteriler {{b3}}
        WHERE MusteriID = @GonderenID;

        IF @Bakiye IS NULL THROW 51001, N'Gönderen bulunamadı!', 1;
        IF @Bakiye < @Tutar THROW 51002, N'Yetersiz bakiye!', 1;

        UPDATE dbo.Musteriler SET Bakiye = Bakiye - @Tutar WHERE MusteriID = @GonderenID;
        UPDATE dbo.Musteriler SET Bakiye = Bakiye + @Tutar WHERE MusteriID = @AliciID;
        IF {{b4}} = 0 THROW 51003, N'Alıcı bulunamadı!', 1;

        {{b5}};
    END TRY
    BEGIN CATCH
        IF {{b6}} <> 0 {{b7}};
        {{b8}};
    END CATCH;
END;
GO`,
    blanks: {
      b1: {
        display: "SET XACT_ABORT ON",
        answers: ["SET XACT_ABORT ON"],
        hint: "Çalışma zamanı hatası oluşursa tüm transaction'ın otomatik geri alınmasını (uncommittable olmasını) sağlar.",
        level: "normal"
      },
      b2: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "Para düşme ve ekleme adımlarını tek bir atomik paket halinde başlatır.",
        level: "normal"
      },
      b3: {
        display: "WITH (UPDLOCK, ROWLOCK)",
        answers: ["WITH (UPDLOCK, ROWLOCK)", "WITH(UPDLOCK,ROWLOCK)", "WITH (UPDLOCK,ROWLOCK)", "WITH (ROWLOCK, UPDLOCK)"],
        hint: "Okuma anında ilgili satıra güncelleme kilidi koyarak Race Condition'ı önler.",
        level: "normal"
      },
      b4: {
        display: "@@ROWCOUNT",
        answers: ["@@ROWCOUNT"],
        hint: "Alıcı UPDATE sorgusunun kaç satır etkilediğini kontrol eder (0 ise alıcı yoktur).",
        level: "hard"
      },
      b5: {
        display: "COMMIT TRANSACTION",
        answers: ["COMMIT TRANSACTION", "COMMIT TRAN", "COMMIT"],
        hint: "Tüm adımlar hatasız bittiyse transferi kalıcı olarak onaylar.",
        level: "normal"
      },
      b6: {
        display: "XACT_STATE()",
        answers: ["XACT_STATE()"],
        hint: "Açık bir transaction olup olmadığını (1, -1 veya 0) kontrol ederek Error 3903'ü önler.",
        level: "normal"
      },
      b7: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN", "ROLLBACK"],
        hint: "Hata anında gönderenden düşülen parayı geri yüklemek için tüm işlemi geri alır.",
        level: "normal"
      },
      b8: {
        display: "THROW",
        answers: ["THROW"],
        hint: "Hatayı çağıran uygulamaya eksiksiz olarak yeniden iletir.",
        level: "hard"
      }
    }
  },

  /* ======================= PDF TEORİK SORULAR (12) ======================= */
  {
    id: "SP-2",
    refId: "SP-2",
    source: "pdf-theory",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "KOLAY",
    kind: "theory",
    title: "SP - Soru 2: SET NOCOUNT ON ve sp_ Öneki",
    promptHtml: "PDF açıklamasındaki kritik kavram boşluklarını doldurunuz.",
    template: `• {{b1}}; : Her INSERT/UPDATE/DELETE sonrasında istemciye gönderilen "{{b2}}" bilgi paketini kapatarak ağ trafiğini azaltır ve gereksiz performans kaybını önler.
• {{b3}} Öneki: SQL Server, bu önekle başlayan bir prosedür çağrıldığında önce aktif veritabanına değil, her zaman {{b4}} veritabanına bakar; bu da ekstra arama maliyeti ve isim çakışması riski doğurur.`,
    blanks: {
      b1: {
        display: "SET NOCOUNT ON",
        answers: ["SET NOCOUNT ON"],
        hint: "Satır sayısı bilgi mesajlarını kapatan T-SQL ayarıdır.",
        level: "normal"
      },
      b2: {
        display: "X rows affected",
        answers: ["X rows affected", "x rows affected"],
        hint: "DML sonrası SSMS/istemciye gönderilen etkilenen satır mesajı (İngilizce kalıp).",
        level: "hard"
      },
      b3: {
        display: "sp_",
        answers: ["sp_"],
        hint: "Sistem saklı yordamlarına ayrılmış olan önek.",
        level: "normal"
      },
      b4: {
        display: "master",
        answers: ["master"],
        hint: "SQL Server'ın sp_ önekli prosedürleri ilk aradığı sistem veritabanı.",
        level: "normal"
      }
    }
  },
  {
    id: "UDF-2",
    refId: "UDF-2",
    source: "pdf-theory",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "KOLAY",
    kind: "theory",
    title: "UDF - Soru 2: UDF İçinde Yasaklı Komutlar",
    promptHtml: "Bir User-Defined Function içinde neden DML ve TRY...CATCH kullanılamaz? Boşlukları doldurunuz.",
    template: `Fonksiyonlar doğrudan {{b1}} ve {{b2}} sorgularının içinde satır bazlı hesaplama yapmak üzere tasarlanmıştır; veritabanı durumunda kalıcı değişiklik ({{b3}}) yapmamaları gerekir. Yan etki riski ve sorgu optimizasyonu güvenliği nedeniyle SQL Server, UDF içinde {{b4}} ve Transaction/TRY...CATCH bloklarını yasaklar.`,
    blanks: {
      b1: {
        display: "SELECT",
        answers: ["SELECT"],
        hint: "Fonksiyonların çağrılabildiği temel okuma sorgusu yan tümcesi.",
        level: "normal"
      },
      b2: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Koşullu filtreleme yan tümcesi.",
        level: "normal"
      },
      b3: {
        display: "side-effect",
        answers: ["side-effect", "side effect", "yan etki"],
        hint: "Dış dünyada / veritabanında beklenmedik kalıcı değişiklik oluşturma durumu.",
        level: "hard"
      },
      b4: {
        display: "DML",
        answers: ["DML", "INSERT/UPDATE/DELETE"],
        hint: "INSERT, UPDATE, DELETE komutlarının ortak kısaltması.",
        level: "normal"
      }
    }
  },
  {
    id: "UDF-4",
    refId: "UDF-4",
    source: "pdf-theory",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "theory",
    title: "UDF - Soru 4: Inline TVF vs Multi-Statement TVF",
    promptHtml: "İki TVF türü arasındaki performans farkını belirten boşlukları doldurunuz.",
    template: `{{b1}} tek bir RETURN (SELECT ...) ifadesi içerir; SQL Server Query Optimizer bu sorguyu ana sorguyla birleştirip indeksleri doğrudan kullanabilir. {{b2}} ise BEGIN...END içinde bir tablo değişkenini ({{b3}}) doldurur; bu değişken için {{b4}} tutulmadığından büyük tablolarda kötü {{b5}} üretebilir. Bu yüzden performans için daima {{b6}} tercih edilmelidir.`,
    blanks: {
      b1: {
        display: "Inline TVF",
        answers: ["Inline TVF", "ITVF"],
        hint: "Tek bir SELECT ifadesinden oluşan, View gibi çalışan hızlı TVF türü.",
        level: "normal"
      },
      b2: {
        display: "Multi-Statement TVF",
        answers: ["Multi-Statement TVF", "MSTVF", "Multi Statement TVF"],
        hint: "Birden fazla ifade ve @Tablo değişkeni kullanan TVF türü.",
        level: "normal"
      },
      b3: {
        display: "@Tablo",
        answers: ["@Tablo", "@Rapor", "tablo değişkeni"],
        hint: "Multi-Statement TVF içinde tanımlanan değişken (ör. @Tablo).",
        level: "hard"
      },
      b4: {
        display: "istatistik",
        answers: ["istatistik", "statistics"],
        hint: "Query Optimizer'ın doğru plan seçmek için ihtiyaç duyduğu veri dağılım bilgisi.",
        level: "normal"
      },
      b5: {
        display: "Execution Plan",
        answers: ["Execution Plan", "yürütme planı"],
        hint: "SQL Server'ın sorguyu çalıştırmak için ürettiği yol haritası.",
        level: "hard"
      },
      b6: {
        display: "Inline TVF",
        answers: ["Inline TVF", "ITVF"],
        hint: "Büyük tablolarda performans için her zaman tercih edilen tür.",
        level: "normal"
      }
    }
  },
  {
    id: "IDX-1",
    refId: "IDX-1",
    source: "pdf-theory",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "KOLAY",
    kind: "theory",
    title: "IDX - Soru 1: Clustered Index ve Heap",
    promptHtml: "Clustered Index sayısı ve indekssiz tablo kavramlarını doldurunuz.",
    template: `Bir tabloda en fazla {{b1}} adet {{b2}} bulunabilir; çünkü verinin disk üzerindeki {{b3}} sıralamasını belirler. Hiç Clustered Index olmayan tabloya {{b4}} (Yığın) denir ve aramalar {{b5}} olarak yapılır.`,
    blanks: {
      b1: {
        display: "1",
        answers: ["1", "bir"],
        hint: "Veri diske aynı anda sadece tek bir düzende dizilebilir.",
        level: "normal"
      },
      b2: {
        display: "Clustered Index",
        answers: ["Clustered Index", "kümelenmiş indeks"],
        hint: "Fiziksel veri sırasını belirleyen indeks türü.",
        level: "normal"
      },
      b3: {
        display: "fiziksel",
        answers: ["fiziksel"],
        hint: "Disk üzerindeki gerçek yerleşim sıralaması.",
        level: "hard"
      },
      b4: {
        display: "Heap",
        answers: ["Heap"],
        hint: "Clustered Index olmayan yığın yapıdaki tablo adı.",
        level: "normal"
      },
      b5: {
        display: "Table Scan",
        answers: ["Table Scan"],
        hint: "Heap tabloda tüm satırların baştan sona okunduğu tarama işlemi.",
        level: "normal"
      }
    }
  },
  {
    id: "IDX-2",
    refId: "IDX-2",
    source: "pdf-theory",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "KOLAY",
    kind: "theory",
    title: "IDX - Soru 2: Gözlem Araçları ve Logical Reads",
    promptHtml: "SSMS performans ölçüm araçları ve <code>logical reads</code> tanımını doldurunuz.",
    template: `SSMS'te {{b1}} ({{b2}}) ve {{b3}}; birlikte kullanılır. {{b4}}, sorgunun RAM (Buffer Pool) üzerinden okuduğu toplam {{b5}} sayısını ifade eder.`,
    blanks: {
      b1: {
        display: "Actual Execution Plan",
        answers: ["Actual Execution Plan", "Execution Plan"],
        hint: "Sorgunun gerçekten nasıl çalıştığını görsel olarak gösteren plan.",
        level: "normal"
      },
      b2: {
        display: "Ctrl + M",
        answers: ["Ctrl + M", "Ctrl+M"],
        hint: "SSMS'te Actual Execution Plan kısayol tuşu.",
        level: "hard"
      },
      b3: {
        display: "SET STATISTICS IO ON",
        answers: ["SET STATISTICS IO ON"],
        hint: "Okunan sayfa (logical/physical reads) sayılarını Messages sekmesinde gösteren komut.",
        level: "normal"
      },
      b4: {
        display: "logical reads",
        answers: ["logical reads"],
        hint: "RAM (Buffer Pool) üzerinden okunan sayfa sayısını gösteren metrik.",
        level: "normal"
      },
      b5: {
        display: "8 KB Page",
        answers: ["8 KB Page", "8KB Page", "8 KB sayfa", "8 KB"],
        hint: "SQL Server'da diskteki ve bellekteki en küçük veri sayfası boyutu.",
        level: "normal"
      }
    }
  },
  {
    id: "IDX-4",
    refId: "IDX-4",
    source: "pdf-theory",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "theory",
    title: "IDX - Soru 4: En Sol Kolon Kuralı",
    promptHtml: "Bileşik indekste <code>WHERE BirimFiyat &gt; 5000</code> sorgusunun neden Seek yapamadığını doldurunuz.",
    template: `{{b1}} Kuralı (Left-Most Prefix Rule): B-Tree sıralaması önce {{b2}}'ye, aynı kategori içinde ise BirimFiyat'a göre dizilir. İlk kolon filtrede yer almadığı için motor ağaçta hedefe doğrudan atlayamaz ({{b3}} yapamaz) ve tüm yaprak sayfaları baştan sona taramak ({{b4}}) zorunda kalır.`,
    blanks: {
      b1: {
        display: "En Sol Kolon",
        answers: ["En Sol Kolon", "En Sol Kolon Kuralı", "Left-Most Prefix"],
        hint: "Bileşik indeksin ilk kolonundan başlamadan arama yapılamayacağını belirten kural.",
        level: "normal"
      },
      b2: {
        display: "KategoriID",
        answers: ["KategoriID"],
        hint: "IX_Test (KategoriID, BirimFiyat) indeksindeki ilk (en sol) kolon.",
        level: "normal"
      },
      b3: {
        display: "Index Seek",
        answers: ["Index Seek"],
        hint: "B-Tree ağacında doğrudan hedef satıra atlama operatörü.",
        level: "normal"
      },
      b4: {
        display: "Index Scan",
        answers: ["Index Scan"],
        hint: "İndeks yaprak sayfalarının tamamının baştan sona okunması.",
        level: "normal"
      }
    }
  },
  {
    id: "TRG-1",
    refId: "TRG-1",
    source: "pdf-theory",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "KOLAY",
    kind: "theory",
    title: "TRG - Soru 1: INSERTED ve DELETED Tabloları",
    promptHtml: "DML işlemlerinde sanal bellek tablolarının doluluk durumunu tamamlayınız.",
    template: `• INSERT: {{b1}} dolu (yeni satırlar), {{b2}} boş.
• DELETE: INSERTED boş, {{b3}} dolu (silinen satırlar).
• UPDATE: Her ikisi de dolu (DELETED = {{b4}} değer, INSERTED = {{b5}} değer).`,
    blanks: {
      b1: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "Eklenen yeni satırları tutan sanal tablo.",
        level: "normal"
      },
      b2: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "INSERT sırasında hiçbir satır silinmediği için bu tablo boştur.",
        level: "hard"
      },
      b3: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "DELETE sırasında silinen satırların kopyalandığı sanal tablo.",
        level: "normal"
      },
      b4: {
        display: "eski",
        answers: ["eski", "önceki"],
        hint: "UPDATE öncesindeki değer DELETED tablosundadır.",
        level: "normal"
      },
      b5: {
        display: "yeni",
        answers: ["yeni", "sonraki"],
        hint: "UPDATE sonrasındaki değer INSERTED tablosundadır.",
        level: "normal"
      }
    }
  },
  {
    id: "TRG-2",
    refId: "TRG-2",
    source: "pdf-theory",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "KOLAY",
    kind: "theory",
    title: "TRG - Soru 2: VIEW Üzerinde Trigger",
    promptHtml: "Çok tablolu bir <code>VIEW</code> üzerinde hangi trigger türünün kullanılabileceğini doldurunuz.",
    template: `Çok tablolu (JOIN içeren) bir VIEW üzerine yalnızca {{b1}} trigger tanımlanabilir. SQL Server, View üzerinde {{b2}} trigger oluşturulmasına izin vermez.`,
    blanks: {
      b1: {
        display: "INSTEAD OF",
        answers: ["INSTEAD OF", "INSTEAD OF trigger"],
        hint: "Asıl komutu baypas edip yerine çalışan trigger türü.",
        level: "normal"
      },
      b2: {
        display: "AFTER",
        answers: ["AFTER", "AFTER trigger"],
        hint: "View üzerinde yasak olan trigger türü.",
        level: "normal"
      }
    }
  },
  {
    id: "TRN-1",
    refId: "TRN-1",
    source: "pdf-theory",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "KOLAY",
    kind: "theory",
    title: "TRN - Soru 1: ACID İlkeleri",
    promptHtml: "ACID kısaltmasındaki 4 ilkenin adını ve kritik dosyasını doldurunuz.",
    template: `• {{b1}}: Tüm adımlar ya hep birlikte tamamlanır ya da hiçbiri yapılmamış gibi geri alınır.
• {{b2}}: İşlem öncesi ve sonrası tüm kısıtlar (PK/FK/CHECK) ve bakiye dengesi korunur.
• {{b3}}: Eşzamanlı işlemler birbirinin henüz onaylanmamış ara verisini göremez.
• {{b4}}: COMMIT sonrası elektrik kesilse bile ({{b5}} Transaction Log ile) veri kalıcıdır.`,
    blanks: {
      b1: {
        display: "Atomicity",
        answers: ["Atomicity", "Atomiklik"],
        hint: "'Ya hep ya hiç' ilkesi (A).",
        level: "normal"
      },
      b2: {
        display: "Consistency",
        answers: ["Consistency", "Tutarlılık"],
        hint: "Veri bütünlüğü ve kısıtların korunması ilkesi (C).",
        level: "normal"
      },
      b3: {
        display: "Isolation",
        answers: ["Isolation", "Yalıtım", "İzolasyon"],
        hint: "Eşzamanlı işlemlerin birbirinden yalıtılması ilkesi (I).",
        level: "normal"
      },
      b4: {
        display: "Durability",
        answers: ["Durability", "Kalıcılık"],
        hint: "COMMIT sonrası verinin kaybolmaması ilkesi (D).",
        level: "normal"
      },
      b5: {
        display: ".ldf",
        answers: [".ldf", "ldf"],
        hint: "SQL Server Transaction Log dosyasının uzantısı.",
        level: "hard"
      }
    }
  },
  {
    id: "TRN-2",
    refId: "TRN-2",
    source: "pdf-theory",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "KOLAY",
    kind: "theory",
    title: "TRN - Soru 2: XACT_STATE() ve Error 3903",
    promptHtml: "<code>CATCH</code> bloğunda <code>IF XACT_STATE() &lt;&gt; 0</code> kontrolünün neden yapıldığını doldurunuz.",
    template: `Eğer açık bir transaction yoksa ({{b1}} = 0), {{b2}} komutunu çağırmak SQL Server'da kendi başına {{b3}} hatası üretir. XACT_STATE() <> 0 kontrolü yalnızca aktif ({{b4}}) veya askıda kalmış ({{b5}}) bir işlem varken geri alma yapılmasını güvence altına alır.`,
    blanks: {
      b1: {
        display: "XACT_STATE()",
        answers: ["XACT_STATE()"],
        hint: "Mevcut transaction durumunu döndüren sistem fonksiyonu.",
        level: "normal"
      },
      b2: {
        display: "ROLLBACK",
        answers: ["ROLLBACK", "ROLLBACK TRANSACTION"],
        hint: "Açık işlem yokken çağrıldığında hata üreten geri alma komutu.",
        level: "normal"
      },
      b3: {
        display: "Error 3903",
        answers: ["Error 3903", "3903"],
        hint: "'ROLLBACK TRANSACTION request has no corresponding BEGIN TRANSACTION' hata numarası.",
        level: "normal"
      },
      b4: {
        display: "1",
        answers: ["1"],
        hint: "Commit edilebilir sağlıklı açık transaction değeri.",
        level: "hard"
      },
      b5: {
        display: "-1",
        answers: ["-1"],
        hint: "Ölümcül hata almış, yalnızca ROLLBACK yapılabilen transaction değeri.",
        level: "hard"
      }
    }
  },
  {
    id: "TRN-3",
    refId: "TRN-3",
    source: "pdf-theory",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "theory",
    title: "TRN - Soru 3: Dirty Read (Kirli Okuma)",
    promptHtml: "Dirty Read anomalisi ve ilgili izolasyon seviyesi / tablo ipucunu doldurunuz.",
    template: `{{b1}}, başka bir işlemin henüz {{b2}} etmediği (geri alma ihtimali olan) geçici veriyi okumaktır. {{b3}} ({{b4}}) kilitleri yok saydığı için bu anomaliye izin verir. Diğer işlem {{b5}} yaparsa gerçekte hiç var olmamış bakiye veya sipariş üzerinden yanlış rapor/fatura üretilir.`,
    blanks: {
      b1: {
        display: "Dirty Read",
        answers: ["Dirty Read", "Kirli Okuma"],
        hint: "Onaylanmamış geçici veriyi okuma anomalisi.",
        level: "normal"
      },
      b2: {
        display: "COMMIT",
        answers: ["COMMIT"],
        hint: "Transaction'ı kalıcı olarak onaylayan komut.",
        level: "hard"
      },
      b3: {
        display: "READ UNCOMMITTED",
        answers: ["READ UNCOMMITTED"],
        hint: "En düşük izolasyon seviyesi; kilitleri yok sayarak kirli okumaya izin verir.",
        level: "normal"
      },
      b4: {
        display: "WITH (NOLOCK)",
        answers: ["WITH (NOLOCK)", "NOLOCK", "WITH(NOLOCK)"],
        hint: "Sorgu bazında READ UNCOMMITTED etkisi yaratan tablo ipucu.",
        level: "normal"
      },
      b5: {
        display: "ROLLBACK",
        answers: ["ROLLBACK"],
        hint: "Geçici veriyi iptal edip geri alan komut.",
        level: "normal"
      }
    }
  },
  {
    id: "TRN-4",
    refId: "TRN-4",
    source: "pdf-theory",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "theory",
    title: "TRN - Soru 4: Nested Transaction ve @@TRANCOUNT",
    promptHtml: "İç içe (Nested) transaction sonucunda <code>@@TRANCOUNT</code> değerini ve kalıcılık durumunu doldurunuz.",
    template: `En dıştaki {{b1}} tüm işlem ağacını iptal eder; {{b2}} = {{b3}} olur ve içerideki {{b4}} edilmiş ekleme dahi tamamen geri alınır. İçerideki COMMIT sadece sayacı {{b5}}'den {{b6}}'e düşürür, veriyi diske mühürlemez.`,
    blanks: {
      b1: {
        display: "ROLLBACK",
        answers: ["ROLLBACK", "ROLLBACK TRANSACTION"],
        hint: "Sayacı tek seferde sıfırlayıp tüm işlem ağacını iptal eden komut.",
        level: "normal"
      },
      b2: {
        display: "@@TRANCOUNT",
        answers: ["@@TRANCOUNT"],
        hint: "Açık iç içe transaction sayısını tutan sistem değişkeni.",
        level: "normal"
      },
      b3: {
        display: "0",
        answers: ["0"],
        hint: "ROLLBACK sonrası açık transaction sayısı kaç olur?",
        level: "normal"
      },
      b4: {
        display: "COMMIT",
        answers: ["COMMIT"],
        hint: "İçerideki transaction'da çalıştırılan onay komutu.",
        level: "normal"
      },
      b5: {
        display: "2",
        answers: ["2"],
        hint: "2 iç içe BEGIN TRAN sonrası sayaç 2'dir.",
        level: "hard"
      },
      b6: {
        display: "1",
        answers: ["1"],
        hint: "İçerideki COMMIT sayacı 1 azaltır.",
        level: "hard"
      }
    }
  },

  /* ======================= EKSTRA FİNAL SORULARI (10) ======================= */
  {
    id: "EXTRA-1",
    source: "extra",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 1 (SP): Stok Artırma ve Güncel Stoğu OUTPUT Döndürme",
    promptHtml:
      "<code>dbo.Urunler</code> tablosunda belirtilen ürünün stoğunu artıran, <code>@Miktar &lt;= 0</code> gelirse <code>THROW</code> fırlatan ve güncel stoğu <code>@GuncelStok OUTPUT</code> ile döndüren <code>dbo.usp_StokEkle</code> prosedürünü tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_StokEkle
    @UrunID INT,
    @Miktar INT,
    @GuncelStok INT {{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF @Miktar <= 0
        {{b2}} 50201, N'Eklenecek miktar 0''dan büyük olmalıdır!', 1;

    UPDATE dbo.Urunler
    SET StokMiktari = StokMiktari + @Miktar
    WHERE UrunID = @UrunID;

    IF {{b3}} = 0
        THROW 50202, N'Ürün bulunamadı!', 1;

    SELECT {{b4}} = StokMiktari
    FROM dbo.Urunler
    WHERE UrunID = @UrunID;
END;
GO

DECLARE @YeniStok INT;
{{b5}} dbo.usp_StokEkle @UrunID = 1, @Miktar = 25, @GuncelStok = @YeniStok {{b6}};
SELECT @YeniStok AS GuncelStok;`,
    blanks: {
      b1: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Güncel stoğu prosedür dışına döndüreceğimiz çıkış parametresi anahtar kelimesi.",
        level: "normal"
      },
      b2: {
        display: "THROW",
        answers: ["THROW"],
        hint: "50201 koduyla özel hata fırlatan komut.",
        level: "normal"
      },
      b3: {
        display: "@@ROWCOUNT",
        answers: ["@@ROWCOUNT"],
        hint: "UPDATE sorgusunun kaç satır etkilediğini kontrol eder; 0 ise ürün yoktur.",
        level: "normal"
      },
      b4: {
        display: "@GuncelStok",
        answers: ["@GuncelStok"],
        hint: "Sorgu sonucundaki güncel stok değerini OUTPUT parametresine atar.",
        level: "normal"
      },
      b5: {
        display: "EXEC",
        answers: ["EXEC", "EXECUTE"],
        hint: "Stored Procedure çalıştırma komutu.",
        level: "hard"
      },
      b6: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "EXEC çağrısında OUTPUT yazılmazsa @YeniStok değişkeni NULL kalır.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-2",
    source: "extra",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 2 (SP): Opsiyonel Parametreli Sipariş Filtreleme",
    promptHtml:
      "<code>dbo.Siparisler</code> tablosunu opsiyonel <code>@MusteriID</code> ve <code>@Durum</code> parametrelerine göre filtreleyen, en yeni siparişleri en üstte getiren <code>dbo.usp_SiparisFiltrele</code> yordamını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_SiparisFiltrele
    @MusteriID INT {{b1}},
    @Durum NVARCHAR(30) {{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    SELECT s.SiparisID, m.Ad + N' ' + m.Soyad AS Musteri, s.SiparisTarihi, s.Durum
    FROM dbo.Siparisler s
    {{b3}} dbo.Musteriler m ON s.MusteriID = m.MusteriID
    WHERE (@MusteriID {{b4}} OR s.MusteriID = @MusteriID)
      AND (@Durum IS NULL {{b5}} s.Durum = @Durum)
    ORDER BY s.SiparisTarihi {{b6}};
END;
GO`,
    blanks: {
      b1: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "@MusteriID parametresini opsiyonel yapmak için varsayılan değer atanır.",
        level: "normal"
      },
      b2: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "@Durum parametresi de gönderilmezse tüm durumları getirmelidir.",
        level: "hard"
      },
      b3: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Müşteri adını getirmek için Siparisler ve Musteriler birleştirilir.",
        level: "normal"
      },
      b4: {
        display: "IS NULL",
        answers: ["IS NULL"],
        hint: "NULL kontrolü '=' yerine IS NULL ile yapılır.",
        level: "normal"
      },
      b5: {
        display: "OR",
        answers: ["OR"],
        hint: "@Durum NULL ise veya sütun @Durum ile eşitse satır seçilir.",
        level: "normal"
      },
      b6: {
        display: "DESC",
        answers: ["DESC"],
        hint: "En yeni siparişlerin en üstte görünmesi için azalan (DESC) sıralama kullanılır.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-3",
    source: "extra",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "KOLAY",
    kind: "code",
    title: "Ekstra 3 (UDF): İndirimli Fiyat Hesaplayan Scalar Function",
    promptHtml:
      "<code>@Fiyat</code> ve yüzde olarak <code>@IndirimOrani</code> (ör. 15) alıp indirimli fiyatı döndüren <code>dbo.fn_IndirimliFiyat</code> Scalar UDF'ini tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_IndirimliFiyat (
    @Fiyat DECIMAL(10,2),
    @IndirimOrani DECIMAL(5,2)
)
{{b1}} DECIMAL(10,2)
AS
BEGIN
    {{b2}} @Fiyat * (1 - @IndirimOrani / {{b3}});
END;
GO

SELECT UrunAdi, BirimFiyat, {{b4}}(BirimFiyat, 15) AS Indirimli
FROM dbo.Urunler
WHERE {{b5}} = 1;`,
    blanks: {
      b1: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Fonksiyon başlığında dönüş tipini bildirirken sonu S ile biten RETURNS kullanılır.",
        level: "normal"
      },
      b2: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Gövde içinde hesaplanan tek değeri döndürürken RETURN kullanılır.",
        level: "normal"
      },
      b3: {
        display: "100.0",
        answers: ["100.0", "100", "100.00"],
        hint: "Yüzde oranını ondalığa çevirmek için 100'e bölünür.",
        level: "normal"
      },
      b4: {
        display: "dbo.fn_IndirimliFiyat",
        answers: ["dbo.fn_IndirimliFiyat"],
        hint: "Scalar Function çağrısında şema öneki (dbo.) zorunludur.",
        level: "normal"
      },
      b5: {
        display: "AktifMi",
        answers: ["AktifMi"],
        hint: "Urunler tablosunda ürünün satışta olup olmadığını tutan BIT kolonu.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-4",
    source: "extra",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 4 (UDF): Tamamlanan Müşteri Siparişleri (Inline TVF)",
    promptHtml:
      "Belirli bir müşterinin yalnızca <code>Durum = N'Tamamlandı'</code> olan siparişlerini tablo olarak döndüren <code>dbo.fn_MusteriTamamlananSiparisler</code> Inline TVF'ini tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_MusteriTamamlananSiparisler (@MusteriID INT)
{{b1}} {{b2}}
AS
{{b3}} (
    SELECT SiparisID, SiparisTarihi, KargoUcreti
    FROM dbo.Siparisler
    WHERE MusteriID = @MusteriID
      {{b4}} Durum = {{b5}}
);
GO

SELECT * {{b6}} dbo.fn_MusteriTamamlananSiparisler(1);`,
    blanks: {
      b1: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Fonksiyon başlığındaki dönüş tipi anahtar kelimesi.",
        level: "hard"
      },
      b2: {
        display: "TABLE",
        answers: ["TABLE"],
        hint: "Inline TVF'in dönüş tipi doğrudan TABLE'dır.",
        level: "normal"
      },
      b3: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Inline TVF'te BEGIN...END olmadan doğrudan tek RETURN (SELECT ...) yazılır.",
        level: "normal"
      },
      b4: {
        display: "AND",
        answers: ["AND"],
        hint: "Hem müşteri ID'si hem de sipariş durumu koşulu aynı anda sağlanmalıdır.",
        level: "normal"
      },
      b5: {
        display: "N'Tamamlandı'",
        answers: ["N'Tamamlandı'", "N'Tamamlandi'"],
        hint: "NVARCHAR Türkçe metin değeri N'...' formatında yazılır.",
        level: "normal"
      },
      b6: {
        display: "FROM",
        answers: ["FROM"],
        hint: "TVF çıktısı bir tablo gibi FROM yan tümcesinden okunur.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-5",
    source: "extra",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 5 (IDX): Bileşik + Covering Index Tasarımı",
    promptHtml:
      "<code>WHERE KategoriID = 1 AND BirimFiyat &gt; 10000</code> sorgusuyla <code>UrunAdi, StokMiktari</code> kolonlarını okuyan sorgu için Key Lookup yapmayan bileşik Covering Index'i tamamlayınız.",
    template: `CREATE {{b1}} INDEX IX_Urunler_Kategori_Fiyat
{{b2}} dbo.Urunler ({{b3}}, {{b4}})
{{b5}} ({{b6}});
GO

-- Doğru kullanım: En sol kolon (KategoriID) WHERE şartında var -> Index Seek!
SELECT UrunAdi, StokMiktari, BirimFiyat
FROM dbo.Urunler
WHERE KategoriID = 1 AND BirimFiyat > 10000;`,
    blanks: {
      b1: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "PK zaten Clustered Index olduğundan yeni indeks Non-Clustered olmalıdır.",
        level: "normal"
      },
      b2: {
        display: "ON",
        answers: ["ON"],
        hint: "İndeks kurulacak tabloyu belirtir.",
        level: "hard"
      },
      b3: {
        display: "KategoriID",
        answers: ["KategoriID"],
        hint: "En Sol Kolon Kuralı: Eşitlik (=) koşulundaki kolon bileşik indekste ÖNCE yazılır.",
        level: "normal"
      },
      b4: {
        display: "BirimFiyat",
        answers: ["BirimFiyat"],
        hint: "Aralık (> 10000) koşulundaki kolon bileşik indekste İKİNCİ sıraya konur.",
        level: "normal"
      },
      b5: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Sadece SELECT'te okunan kolonları yaprak seviyeye taşır (Key Lookup = 0).",
        level: "normal"
      },
      b6: {
        display: "UrunAdi, StokMiktari",
        answers: ["UrunAdi, StokMiktari", "UrunAdi,StokMiktari", "StokMiktari, UrunAdi", "StokMiktari,UrunAdi"],
        hint: "WHERE şartında olmayıp sadece SELECT listesinde yer alan iki kolon.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-6",
    source: "extra",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 6 (IDX): SARGable LIKE Sorgusu + Aktif Ürünler Filtered Index",
    promptHtml:
      "<code>LEFT(Ad, 1) = N'A'</code> gibi indeks öldüren sorguyu SARGable hale getiriniz ve yalnızca aktif ürünler için Filtered Index yazınız.",
    template: `-- YANLIŞ: WHERE LEFT(Ad, 1) = N'A'  -> Scan!
-- DOĞRU (SARGable başlangıç araması -> Seek):
SELECT MusteriID, Ad, Soyad
FROM dbo.Musteriler
WHERE Ad {{b1}} {{b2}};

-- Yalnızca AktifMi = 1 ürünleri indeksleyen Filtered Index:
CREATE {{b3}} INDEX IX_Urunler_Aktif_Filtered
ON dbo.Urunler (KategoriID, BirimFiyat)
{{b4}} (UrunAdi)
{{b5}} {{b6}} = 1;
GO`,
    blanks: {
      b1: {
        display: "LIKE",
        answers: ["LIKE"],
        hint: "Sondan joker karakterle ('A%') kullanıldığında indeksi koruyan metin arama operatörü.",
        level: "normal"
      },
      b2: {
        display: "N'A%'",
        answers: ["N'A%'", "'A%'"],
        hint: "Baştan '%A' değil, sadece sondan '%' kullanmak SARGable Index Seek sağlar.",
        level: "normal"
      },
      b3: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "Filtered Index tipi her zaman Non-Clustered'dır.",
        level: "hard"
      },
      b4: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "UrunAdi kolonunu anahtarı şişirmeden yaprak seviyeye ekler.",
        level: "normal"
      },
      b5: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Filtered Index filtre koşulunu başlatır.",
        level: "normal"
      },
      b6: {
        display: "AktifMi",
        answers: ["AktifMi"],
        hint: "Sadece satışta olan aktif ürünleri seçmek için filtrelenen BIT kolon.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-7",
    source: "extra",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 7 (TRG): Sıfır / Negatif Fiyat Engelleme Trigger'ı",
    promptHtml:
      "<code>dbo.Urunler</code> tablosuna ekleme veya güncelleme sırasında <code>BirimFiyat &lt;= 0</code> gelirse işlemi durdurup <code>ROLLBACK</code> yapan tetikleyiciyi tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_UrunFiyatNegatifEngel
ON dbo.Urunler
{{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF {{b2}} (SELECT 1 FROM {{b3}} WHERE BirimFiyat <= 0)
    BEGIN
        {{b4}}(N'Ürün fiyatı 0 veya negatif olamaz!', 16, 1);
        {{b5}};
        {{b6}};
    END;
END;
GO`,
    blanks: {
      b1: {
        display: "AFTER INSERT, UPDATE",
        answers: ["AFTER INSERT, UPDATE", "AFTER INSERT,UPDATE", "AFTER UPDATE, INSERT", "FOR INSERT, UPDATE"],
        hint: "Hem yeni kayıt eklerken hem de güncellerken çalışmalıdır.",
        level: "normal"
      },
      b2: {
        display: "EXISTS",
        answers: ["EXISTS"],
        hint: "Toplu işlemde en az bir hatalı satır bile varsa yakalamamızı sağlayan operatör.",
        level: "normal"
      },
      b3: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "INSERT ve UPDATE sonucunda gelen yeni satır değerleri bu tabloda tutulur.",
        level: "normal"
      },
      b4: {
        display: "RAISERROR",
        answers: ["RAISERROR"],
        hint: "Hata mesajını (16, 1 seviyesiyle) kullanıcıya fırlatır.",
        level: "normal"
      },
      b5: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN", "ROLLBACK"],
        hint: "Geçersiz fiyatı veritabanına yazmadan işlemi tamamen geri alır.",
        level: "normal"
      },
      b6: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "ROLLBACK sonrası trigger gövdesinden hemen çıkar.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-8",
    source: "extra",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 8 (TRG): Sipariş İptalinde Otomatik Stok İadesi (Set-Based)",
    promptHtml:
      "<code>dbo.Siparisler</code> tablosunda <code>Durum</code> kolonu <code>'İptal'</code> olarak değiştirildiğinde ilgili sipariş detaylarındaki adetleri <code>dbo.Urunler</code> stoğuna geri ekleyen tetikleyiciyi tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_SiparisIptalStokIade
ON dbo.Siparisler
AFTER {{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(Durum)
    BEGIN
        ;WITH IadeEdilecek AS (
            SELECT sd.UrunID, {{b2}}(sd.Adet) AS IadeAdet
            FROM {{b3}} i
            INNER JOIN {{b4}} d ON i.SiparisID = d.SiparisID
            INNER JOIN dbo.SiparisDetay sd ON sd.SiparisID = i.SiparisID
            WHERE d.Durum {{b5}} N'İptal' AND i.Durum = N'İptal'
            GROUP BY sd.UrunID
        )
        UPDATE u
        SET u.StokMiktari = u.StokMiktari {{b6}} ie.IadeAdet
        FROM dbo.Urunler u
        INNER JOIN IadeEdilecek ie ON u.UrunID = ie.UrunID;
    END;
END;
GO`,
    blanks: {
      b1: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "Sipariş durumu güncellendiğinde tetiklenmesi gerekir.",
        level: "normal"
      },
      b2: {
        display: "SUM",
        answers: ["SUM"],
        hint: "Aynı anda birden fazla sipariş iptal edilirse ürün bazlı toplam iade adedi alınır.",
        level: "normal"
      },
      b3: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "Siparişin yeni durumunu (i.Durum) tutan sanal tablo.",
        level: "normal"
      },
      b4: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "Siparişin eski durumunu (d.Durum) tutan sanal tablo (çift iadeyi önlemek için!).",
        level: "normal"
      },
      b5: {
        display: "<>",
        answers: ["<>", "!="],
        hint: "Zaten önceden İptal olan sipariş tekrar güncellenirse stok iki kez iade edilmesin!",
        level: "normal"
      },
      b6: {
        display: "+",
        answers: ["+"],
        hint: "Sipariş iptal edildiğinde ürünler stoğa geri EKLENİR.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-9",
    source: "extra",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 9 (TRN): SAVE TRANSACTION (Savepoint) ile Kısmi Geri Alma",
    promptHtml:
      "Kategori ekledikten sonra kayıt noktası (savepoint) oluşturan, hatalı ürün adımını geri alıp yalnızca kategoriyi kalıcı bırakan transaction bloğunu tamamlayınız.",
    template: `{{b1}};
    INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (N'Aksesuar');

    -- Geri dönüş noktası (Savepoint) oluştur:
    {{b2}} KategoriKayitNoktasi;

    INSERT INTO dbo.Urunler (KategoriID, UrunAdi, BirimFiyat, StokMiktari)
    VALUES (SCOPE_IDENTITY(), N'Test Ürün', 500.00, 10);

    -- Sadece Savepoint sonrasını geri al (@@TRANCOUNT düşmez!):
    {{b3}} KategoriKayitNoktasi;

-- Kategori kalıcı olarak kaydedilir:
{{b4}};`,
    blanks: {
      b1: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "Transaction başlatan temel komut.",
        level: "normal"
      },
      b2: {
        display: "SAVE TRANSACTION",
        answers: ["SAVE TRANSACTION", "SAVE TRAN"],
        hint: "Transaction içinde adlandırılmış bir geri dönüş noktası (savepoint) oluşturur.",
        level: "normal"
      },
      b3: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN"],
        hint: "Savepoint adıyla kullanıldığında yalnızca o noktadan sonraki adımları geri alır.",
        level: "normal"
      },
      b4: {
        display: "COMMIT TRANSACTION",
        answers: ["COMMIT TRANSACTION", "COMMIT TRAN", "COMMIT"],
        hint: "Savepoint öncesindeki kategori eklemesini kalıcı olarak onaylar.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-10",
    source: "extra",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 10 (TRN): Atomik Sipariş ve Detay Oluşturma Prosedürü",
    promptHtml:
      "Hem <code>dbo.Siparisler</code> başlığını hem de <code>dbo.SiparisDetay</code> satırını tek bir atomik transaction içinde oluşturan <code>dbo.usp_TopluSiparisOlustur</code> prosedürünü tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_TopluSiparisOlustur
    @MusteriID INT, @UrunID INT, @Adet INT
AS
BEGIN
    SET NOCOUNT ON;
    {{b1}};
    BEGIN TRY
        {{b2}};
        DECLARE @YeniSiparisID INT, @Fiyat DECIMAL(10,2);

        SELECT @Fiyat = BirimFiyat FROM dbo.Urunler WHERE UrunID = @UrunID;
        IF @Fiyat IS NULL THROW 52001, N'Ürün bulunamadı!', 1;

        INSERT INTO dbo.Siparisler (MusteriID, KargoUcreti) VALUES (@MusteriID, 49.90);
        SET @YeniSiparisID = {{b3}};

        INSERT INTO dbo.SiparisDetay (SiparisID, UrunID, Adet, BirimFiyat)
        VALUES (@YeniSiparisID, @UrunID, @Adet, @Fiyat);

        {{b4}};
    END TRY
    BEGIN CATCH
        IF {{b5}} <> 0 {{b6}};
        {{b7}};
    END CATCH;
END;
GO`,
    blanks: {
      b1: {
        display: "SET XACT_ABORT ON",
        answers: ["SET XACT_ABORT ON"],
        hint: "CHECK/FK hatası olursa transaction'ı otomatik geri alınacak duruma alır.",
        level: "normal"
      },
      b2: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "İki INSERT'ün ya hep ya hiç (Atomik) çalışması için transaction başlatılır.",
        level: "normal"
      },
      b3: {
        display: "SCOPE_IDENTITY()",
        answers: ["SCOPE_IDENTITY()"],
        hint: "Yeni eklenen siparişin ID'sini güvenle alıp SiparisDetay'a bağlar.",
        level: "normal"
      },
      b4: {
        display: "COMMIT TRANSACTION",
        answers: ["COMMIT TRANSACTION", "COMMIT TRAN", "COMMIT"],
        hint: "Her iki tablo kaydı da hatasızsa diske onaylar.",
        level: "normal"
      },
      b5: {
        display: "XACT_STATE()",
        answers: ["XACT_STATE()"],
        hint: "Açık transaction varsa geri almak için Error 3903 koruması.",
        level: "normal"
      },
      b6: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN", "ROLLBACK"],
        hint: "Detay eklenemezse yetim sipariş başlığını da geri alır.",
        level: "normal"
      },
      b7: {
        display: "THROW",
        answers: ["THROW"],
        hint: "Hatayı çağıran uygulamaya eksiksiz iletir.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-11",
    source: "extra",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 11 (SP): RETURN Durum Kodu (OUTPUT ile Farkı)",
    promptHtml:
      "Bir ürünün stokta olup olmadığını kontrol edip stok varsa <code>RETURN 0</code>, yoksa <code>RETURN -1</code> durum kodu döndüren <code>dbo.usp_StokDurumKodu</code> yordamını ve çağrısını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_StokDurumKodu
    @UrunID INT
AS
BEGIN
    SET NOCOUNT ON;
    IF {{b1}} (SELECT 1 FROM dbo.Urunler WHERE UrunID = @UrunID AND StokMiktari > 0)
        {{b2}} 0;
    ELSE
        {{b3}} -1;
END;
GO

DECLARE {{b4}} INT;
{{b5}} @Sonuc = dbo.usp_StokDurumKodu @UrunID = 1;
SELECT @Sonuc AS DurumKodu;`,
    blanks: {
      b1: {
        display: "EXISTS",
        answers: ["EXISTS"],
        hint: "Stokta en az 1 adet bulunan ürün kaydının varlığını kontrol eder.",
        level: "normal"
      },
      b2: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Stored Procedure'den yalnızca tek bir tamsayı (INT) durum kodu döndürür.",
        level: "normal"
      },
      b3: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Stok yoksa -1 durum koduyla prosedürden çıkılır.",
        level: "hard"
      },
      b4: {
        display: "@Sonuc",
        answers: ["@Sonuc"],
        hint: "RETURN ile dönen INT kodu yakalamak için tanımlanan değişken.",
        level: "normal"
      },
      b5: {
        display: "EXEC",
        answers: ["EXEC", "EXECUTE"],
        hint: "Dönüş kodu yakalarken EXEC @Degisken = dbo.usp_... sözdizimi kullanılır.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-12",
    source: "extra",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 12 (SP): TRY...CATCH Hata Bilgi Fonksiyonları",
    promptHtml:
      "<code>CATCH</code> bloğunda oluşan hatanın numarasını, mesajını, satırını ve önem derecesini yakalayan sistem fonksiyonlarını tamamlayınız.",
    template: `BEGIN TRY
    UPDATE dbo.Urunler SET BirimFiyat = -50 WHERE UrunID = 1;
END TRY
BEGIN CATCH
    SELECT
        {{b1}} AS HataNo,
        {{b2}} AS HataMesaji,
        {{b3}} AS HataSatiri,
        {{b4}} AS OnemDerecesi;
END CATCH;`,
    blanks: {
      b1: {
        display: "ERROR_NUMBER()",
        answers: ["ERROR_NUMBER()"],
        hint: "Oluşan SQL Server hatasının sayısal kodunu (ör. 547 CHECK ihlali) döndürür.",
        level: "normal"
      },
      b2: {
        display: "ERROR_MESSAGE()",
        answers: ["ERROR_MESSAGE()"],
        hint: "Hatanın tam metin açıklamasını döndüren CATCH fonksiyonudur.",
        level: "normal"
      },
      b3: {
        display: "ERROR_LINE()",
        answers: ["ERROR_LINE()"],
        hint: "Hatanın meydana geldiği satır numarasını döndürür.",
        level: "normal"
      },
      b4: {
        display: "ERROR_SEVERITY()",
        answers: ["ERROR_SEVERITY()"],
        hint: "Hatanın önem/şiddet derecesini (ör. 16 kullanıcı hatası) döndürür.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-13",
    source: "extra",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 13 (UDF): CROSS APPLY ile Her Müşterinin Son Siparişi",
    promptHtml:
      "Inline TVF'i her müşteri satırı için çağırıp en son siparişi getiren <code>CROSS APPLY</code> sorgusunu tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_MusteriSonSiparis (@MusteriID INT)
RETURNS {{b1}}
AS
{{b2}} (
    SELECT {{b3}} 1 SiparisID, SiparisTarihi, Durum
    FROM dbo.Siparisler
    WHERE MusteriID = @MusteriID
    ORDER BY SiparisTarihi {{b4}}
);
GO

SELECT m.Ad, m.Soyad, s.SiparisID, s.SiparisTarihi
FROM dbo.Musteriler m
{{b5}} dbo.fn_MusteriSonSiparis(m.MusteriID) s;`,
    blanks: {
      b1: {
        display: "TABLE",
        answers: ["TABLE"],
        hint: "Inline TVF dönüş tipi her zaman TABLE olarak tanımlanır.",
        level: "normal"
      },
      b2: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Inline TVF'te BEGIN...END olmadan doğrudan RETURN (SELECT ...) yazılır.",
        level: "hard"
      },
      b3: {
        display: "TOP",
        answers: ["TOP"],
        hint: "SQL Server'da yalnızca en üstteki 1 satırı almak için TOP 1 kullanılır.",
        level: "normal"
      },
      b4: {
        display: "DESC",
        answers: ["DESC"],
        hint: "En son (en yeni) sipariş tarihini ilk sıraya getirmek için azalan sıralama yapılır.",
        level: "normal"
      },
      b5: {
        display: "CROSS APPLY",
        answers: ["CROSS APPLY"],
        hint: "Her satır için parametreli bir TVF çağırmaya yarayan birleştirme operatörüdür (INNER JOIN benzeri).",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-14",
    source: "extra",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ZOR",
    kind: "theory",
    title: "Ekstra 14 (UDF): SP vs. UDF Final Karşılaştırma",
    promptHtml:
      "Final sınavında sık çıkan Stored Procedure ve User-Defined Function fark tablosundaki boşlukları doldurunuz.",
    template: `• Stored Procedure {{b1}} komutu ile çağrılır; doğrudan {{b2}} / {{b3}} içinde kullanılamaz.
• UDF içinde tablo verisini değiştiren {{b4}} komutları ve {{b5}} / Transaction blokları yasaktır.
• UDF türleri: tek değer döndüren {{b6}}, en hızlı tablo fonksiyonu olan {{b7}} ve tablo değişkeni dolduran {{b8}}.`,
    blanks: {
      b1: {
        display: "EXEC",
        answers: ["EXEC", "EXECUTE"],
        hint: "Stored Procedure çağırma komutu.",
        level: "normal"
      },
      b2: {
        display: "SELECT",
        answers: ["SELECT"],
        hint: "Scalar UDF'lerin kullanılabildiği ama SP'lerin kullanılamadığı sorgu bölümü.",
        level: "normal"
      },
      b3: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Filtreleme şartı yan tümcesi.",
        level: "hard"
      },
      b4: {
        display: "DML",
        answers: ["DML", "INSERT/UPDATE/DELETE"],
        hint: "Veri değiştirme (INSERT, UPDATE, DELETE) komutlarının genel adı.",
        level: "normal"
      },
      b5: {
        display: "TRY...CATCH",
        answers: ["TRY...CATCH", "TRY CATCH"],
        hint: "Fonksiyon içinde yasak olan hata yakalama bloğu.",
        level: "normal"
      },
      b6: {
        display: "Scalar",
        answers: ["Scalar", "Scalar UDF", "Scalar Function"],
        hint: "Tek bir skaler değer (ör. DECIMAL) döndüren fonksiyon türü.",
        level: "normal"
      },
      b7: {
        display: "Inline TVF",
        answers: ["Inline TVF", "ITVF"],
        hint: "Query Optimizer tarafından ana sorguyla birleştirilen hızlı tablo fonksiyonu.",
        level: "normal"
      },
      b8: {
        display: "Multi-Statement TVF",
        answers: ["Multi-Statement TVF", "MSTVF", "Multi Statement TVF"],
        hint: "BEGIN...END içinde @Tablo dolduran ve istatistik eksikliği olan TVF türü.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-15",
    source: "extra",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "code",
    title: "Ekstra 15 (IDX): İndeks Performans Ölçüm ve Kontrol Komutları",
    promptHtml:
      "SSMS'te okuma sayfası sayısını, çalışma süresini ve bir tablodaki mevcut indeksleri listelemek için kullanılan komutları doldurunuz.",
    template: `-- RAM'den okunan 8 KB sayfa sayısını (logical reads) göster:
SET {{b1}} ON;

-- CPU ve geçen toplam süreyi (ms) göster:
SET {{b2}} ON;

-- Tablo üzerindeki tüm indeksleri listele:
EXEC {{b3}} 'dbo.Siparisler';`,
    blanks: {
      b1: {
        display: "STATISTICS IO",
        answers: ["STATISTICS IO"],
        hint: "logical reads / physical reads sayısını Messages sekmesinde raporlayan ayar.",
        level: "normal"
      },
      b2: {
        display: "STATISTICS TIME",
        answers: ["STATISTICS TIME"],
        hint: "CPU time ve elapsed time değerlerini ms cinsinden raporlayan ayar.",
        level: "normal"
      },
      b3: {
        display: "sp_helpindex",
        answers: ["sp_helpindex"],
        hint: "Bir tablodaki tüm indeksleri gösteren yerleşik SQL Server sistem prosedürü.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-16",
    source: "extra",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ZOR",
    kind: "theory",
    title: "Ekstra 16 (IDX): SARGable Yazım ve Key Lookup Tuzakları",
    promptHtml:
      "İndeks performansında en çok sorulan SARGable ve Covering Index kavramlarını doldurunuz.",
    template: `WHERE içinde kolonu YEAR() veya LEFT() ile sarmalamak indeksi bozar ve {{b1}} yerine {{b2}} yaptırır. Metin aramada {{b3}} gibi sondan joker kullanmak SARGable'dır. Non-Clustered indekste SELECT edilen kolon eksikse {{b4}} oluşur; bunu {{b5}} ile Covering Index kurarak sıfırlarız. Sadece belirli alt kümeyi (ör. Durum = N'İptal') indekslemeye {{b6}} denir.`,
    blanks: {
      b1: {
        display: "Index Seek",
        answers: ["Index Seek"],
        hint: "B-Tree ağacında doğrudan hedef satıra atlama işlemi.",
        level: "normal"
      },
      b2: {
        display: "Index Scan",
        answers: ["Index Scan"],
        hint: "İndeksin tüm yaprak sayfalarının baştan sona taranması.",
        level: "normal"
      },
      b3: {
        display: "LIKE N'A%'",
        answers: ["LIKE N'A%'", "LIKE 'A%'", "N'A%'", "'A%'"],
        hint: "Baştan '%A' değil, sadece sondan '%' içeren başlangıç araması.",
        level: "hard"
      },
      b4: {
        display: "Key Lookup",
        answers: ["Key Lookup"],
        hint: "Eksik kolonu bulmak için Clustered Index'e yapılan maliyetli rastgele okuma.",
        level: "normal"
      },
      b5: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Kolonu anahtar ağacını şişirmeden yaprak seviyesine ekleyen anahtar kelime.",
        level: "normal"
      },
      b6: {
        display: "Filtered Index",
        answers: ["Filtered Index", "filtrelenmiş indeks"],
        hint: "Sonunda WHERE koşulu olan ve disk tasarrufu sağlayan Non-Clustered indeks.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-17",
    source: "extra",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 17 (TRG): Çok Tablolu VIEW Üzerine INSTEAD OF INSERT",
    promptHtml:
      "<code>dbo.vw_UrunKategori</code> görünümüne ekleme yapıldığında veriyi asıl <code>dbo.Urunler</code> tablosuna yönlendiren <code>INSTEAD OF INSERT</code> tetikleyicisini tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_vwUrunKategori_Insert
ON dbo.vw_UrunKategori
{{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    {{b2}} dbo.Urunler (KategoriID, UrunAdi, BirimFiyat, StokMiktari)
    SELECT k.KategoriID, i.UrunAdi, i.BirimFiyat, i.StokMiktari
    FROM {{b3}} i
    {{b4}} dbo.Kategoriler k ON k.KategoriAdi = i.KategoriAdi;
END;
GO`,
    blanks: {
      b1: {
        display: "INSTEAD OF INSERT",
        answers: ["INSTEAD OF INSERT"],
        hint: "SQL Server'da VIEW üzerinde yalnızca INSTEAD OF trigger oluşturulabilir.",
        level: "normal"
      },
      b2: {
        display: "INSERT INTO",
        answers: ["INSERT INTO"],
        hint: "View yerine gerçek tablo olan dbo.Urunler'e kayıt ekler.",
        level: "normal"
      },
      b3: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "View'a gönderilen yeni satırlar bu sanal tabloda bekler.",
        level: "normal"
      },
      b4: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Kategori adını gerçek KategoriID ile eşleştirmek için Set-Based JOIN kullanılır.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-18",
    source: "extra",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "theory",
    title: "Ekstra 18 (TRG): Trigger Yaşam Döngüsü ve Altın Kural",
    promptHtml:
      "Tetikleyicilerin çalışma mantığıyla ilgili kritik sınav cümlelerini doldurunuz.",
    template: `• İşlem tamamlandıktan sonra çalışan ve gerekirse ROLLBACK yapabilen trigger türü {{b1}}; asıl komutu baypas edip yerine çalışan tür {{b2}}'dir.
• Trigger'lar satır başına değil {{b3}} (Statement) başına çalışır; toplu işlemlere karşı daima {{b4}} tabanlı (Set-Based) yazılmalıdır.
• SQL Server'da ayrı bir {{b5}} sanal tablosu yoktur; bunun yerine INSERTED ve DELETED birlikte kullanılır.
• Bir önceki sorgunun kaç satır etkilediğini {{b6}} verir.`,
    blanks: {
      b1: {
        display: "AFTER",
        answers: ["AFTER", "FOR"],
        hint: "DML işlemi tamamlandıktan sonra devreye giren trigger türü.",
        level: "normal"
      },
      b2: {
        display: "INSTEAD OF",
        answers: ["INSTEAD OF"],
        hint: "Soft-Delete ve View güncellemelerinde kullanılan baypas trigger türü.",
        level: "normal"
      },
      b3: {
        display: "komut",
        answers: ["komut", "statement"],
        hint: "100 satır tek INSERT ile eklenirse trigger 100 kez değil, 1 kez (komut başına) çalışır.",
        level: "normal"
      },
      b4: {
        display: "JOIN",
        answers: ["JOIN"],
        hint: "Değişken atayıp tek satır varsaymak yerine sanal tablolarla JOIN kurulur.",
        level: "normal"
      },
      b5: {
        display: "UPDATED",
        answers: ["UPDATED"],
        hint: "Sınavda sık sorulan tuzak: SQL Server'da bulunmayan sanal tablo adı.",
        level: "hard"
      },
      b6: {
        display: "@@ROWCOUNT",
        answers: ["@@ROWCOUNT"],
        hint: "Bir önceki ifadenin etkilediği satır sayısını döndüren sistem değişkeni.",
        level: "hard"
      }
    }
  },
  {
    id: "EXTRA-19",
    source: "extra",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ZOR",
    kind: "code",
    title: "Ekstra 19 (TRN): Deadlock Önleyen Artan ID Sıralı Kilitleme",
    promptHtml:
      "İki kullanıcı aynı anda birbirine (1→2 ve 2→1) transfer yaptığında Deadlock (Hata 1205) oluşmaması için hesapları önce küçük ID, sonra büyük ID sırasıyla kilitleyen deseni tamamlayınız.",
    template: `SET {{b1}} ON;
BEGIN TRY
    {{b2}};
    DECLARE @IlkID INT = {{b3}} WHEN @GonderenID < @AliciID THEN @GonderenID ELSE @AliciID {{b4}};
    DECLARE @IkinciID INT = CASE WHEN @GonderenID < @AliciID THEN @AliciID ELSE @GonderenID END;

    -- Her zaman önce küçük ID, sonra büyük ID kilitlenir (Deadlock önlenir!):
    SELECT Bakiye FROM dbo.Musteriler {{b5}} WHERE MusteriID = @IlkID;
    SELECT Bakiye FROM dbo.Musteriler WITH (UPDLOCK, ROWLOCK) WHERE MusteriID = @IkinciID;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF {{b6}} <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;`,
    blanks: {
      b1: {
        display: "XACT_ABORT",
        answers: ["XACT_ABORT"],
        hint: "Hata anında transaction'ı otomatik geri alınabilir (uncommittable) duruma getirir.",
        level: "normal"
      },
      b2: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "İşlemi tek bir atomik blok olarak başlatır.",
        level: "normal"
      },
      b3: {
        display: "CASE",
        answers: ["CASE"],
        hint: "İki ID arasından küçük olanı seçmek için koşullu ifade başlatır.",
        level: "hard"
      },
      b4: {
        display: "END",
        answers: ["END"],
        hint: "CASE ... WHEN ... THEN ... ELSE yapısını kapatır.",
        level: "hard"
      },
      b5: {
        display: "WITH (UPDLOCK, ROWLOCK)",
        answers: ["WITH (UPDLOCK, ROWLOCK)", "WITH(UPDLOCK,ROWLOCK)", "WITH (ROWLOCK, UPDLOCK)"],
        hint: "Satır düzeyinde güncelleme kilidi alarak eşzamanlı çakışmayı önler.",
        level: "normal"
      },
      b6: {
        display: "XACT_STATE()",
        answers: ["XACT_STATE()"],
        hint: "Error 3903 almamak için açık transaction kontrolü yapar.",
        level: "normal"
      }
    }
  },
  {
    id: "EXTRA-20",
    source: "extra",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "theory",
    title: "Ekstra 20 (TRN): İzolasyon Seviyeleri, Kilitler ve Deadlock Kodu",
    promptHtml:
      "Eşzamanlılık (Concurrency), kilit türleri ve Deadlock hata kodu boşluklarını doldurunuz.",
    template: `• {{b1}} seviyesi kilitleri yok saydığı için {{b2}} anomalisine izin verir.
• SQL Server'ın varsayılan izolasyon seviyesi {{b3}}'dir; yalnızca onaylanmış veriyi okutur.
• En sıkı seviye olan {{b4}}, aynı aralıkta yeni satır belirmesini ({{b5}}) dahi engeller.
• Okuma kilidi {{b6}}, yazma kilidi {{b7}} olarak adlandırılır. Ters sırayla kilitlenen işlemler Deadlock üretir ve hata kodu {{b8}}'dir.`,
    blanks: {
      b1: {
        display: "READ UNCOMMITTED",
        answers: ["READ UNCOMMITTED"],
        hint: "WITH (NOLOCK) ile aynı etkiyi veren en gevşek izolasyon seviyesi.",
        level: "normal"
      },
      b2: {
        display: "Dirty Read",
        answers: ["Dirty Read", "Kirli Okuma"],
        hint: "Henüz COMMIT edilmemiş veriyi okuma hatası.",
        level: "normal"
      },
      b3: {
        display: "READ COMMITTED",
        answers: ["READ COMMITTED"],
        hint: "SQL Server'ın varsayılan izolasyon seviyesidir.",
        level: "normal"
      },
      b4: {
        display: "SERIALIZABLE",
        answers: ["SERIALIZABLE"],
        hint: "İşlemleri sanki tek tek sırayla çalışıyormuş gibi yalıtan en yüksek seviye.",
        level: "hard"
      },
      b5: {
        display: "Phantom Read",
        answers: ["Phantom Read", "Hayalet Okuma"],
        hint: "Aynı sorgu tekrar çalıştığında yeni eklenmiş satırların belirmesi anomalisi.",
        level: "hard"
      },
      b6: {
        display: "Shared (S)",
        answers: ["Shared (S)", "Shared", "S"],
        hint: "SELECT sırasında alınan paylaşılabilir okuma kilidi.",
        level: "normal"
      },
      b7: {
        display: "Exclusive (X)",
        answers: ["Exclusive (X)", "Exclusive", "X"],
        hint: "INSERT/UPDATE/DELETE sırasında alınan özel yazma kilidi.",
        level: "normal"
      },
      b8: {
        display: "1205",
        answers: ["1205", "Hata 1205", "Error 1205"],
        hint: "SQL Server'da Deadlock kurbanı (victim) için dönen hata numarası.",
        level: "normal"
      }
    }
  },

  /* ======================= PDF ORTA ODAK SORULARI (15) ======================= */
  {
    id: "ORTA-1",
    source: "orta-focus",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 1 (SP-3 Benzeri): Opsiyonel Şehir ve Min Bakiye Filtreleme",
    promptHtml:
      "Opsiyonel <code>@Sehir</code> ve <code>@MinBakiye</code> parametreleri alarak müşterileri filtreleyen (NULL gönderilirse o filtreyi atlayan) <code>dbo.usp_MusteriAra</code> yordamını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_MusteriAra
    @Sehir NVARCHAR(50) {{b1}},
    @MinBakiye DECIMAL(12,2) {{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    SELECT MusteriID, Ad, Soyad, Sehir, Bakiye
    FROM dbo.Musteriler
    WHERE (@Sehir {{b3}} OR Sehir = @Sehir)
      AND (@MinBakiye IS NULL {{b4}} Bakiye {{b5}} @MinBakiye)
    ORDER BY Bakiye {{b6}};
END;
GO

{{b7}} dbo.usp_MusteriAra @Sehir = {{b8}};`,
    blanks: {
      b1: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "@Sehir parametresi çağrıda gönderilmezse NULL alması için varsayılan değer atanır.",
        level: "normal"
      },
      b2: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "@MinBakiye parametresi de opsiyoneldir; varsayılan değer = NULL yapılır.",
        level: "hard"
      },
      b3: {
        display: "IS NULL",
        answers: ["IS NULL"],
        hint: "SQL'de NULL kontrolü '=' ile değil IS NULL ile yapılır.",
        level: "normal"
      },
      b4: {
        display: "OR",
        answers: ["OR"],
        hint: "Parametre NULL ise veya koşul sağlanıyorsa satırı geçirmek için OR kullanılır.",
        level: "normal"
      },
      b5: {
        display: ">=",
        answers: [">="],
        hint: "Minimum bakiye koşulu olduğu için Bakiye, @MinBakiye değerine büyük veya eşit olmalıdır.",
        level: "hard"
      },
      b6: {
        display: "DESC",
        answers: ["DESC"],
        hint: "En yüksek bakiyeli müşterileri en üstte göstermek için azalan sıralama yapılır.",
        level: "normal"
      },
      b7: {
        display: "EXEC",
        answers: ["EXEC", "EXECUTE"],
        hint: "Stored Procedure çağırma komutu.",
        level: "normal"
      },
      b8: {
        display: "N'İstanbul'",
        answers: ["N'İstanbul'", "'İstanbul'", "N'Istanbul'"],
        hint: "Unicode Türkçe şehir adı N'...' formatında yazılır.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-2",
    source: "orta-focus",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 2 (SP-3 Benzeri): Opsiyonel Parametreli Sipariş Arama",
    promptHtml:
      "Opsiyonel <code>@MusteriID</code> ve <code>@MinKargo</code> parametreleriyle <code>dbo.Siparisler</code> tablosunu müşteri adıyla birleştirerek listeleyen <code>dbo.usp_SiparisAra</code> prosedürünü tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_SiparisAra
    @MusteriID INT {{b1}},
    @MinKargo DECIMAL(8,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT s.SiparisID, m.Ad, m.Soyad, s.KargoUcreti, s.Durum
    FROM dbo.Siparisler s
    {{b2}} dbo.Musteriler m {{b3}} s.MusteriID = m.MusteriID
    WHERE (@MusteriID {{b4}} OR s.MusteriID = @MusteriID)
      AND (@MinKargo IS NULL OR s.KargoUcreti {{b5}} @MinKargo)
    ORDER BY s.SiparisTarihi {{b6}};
END;
GO

EXEC dbo.usp_SiparisAra {{b7}};`,
    blanks: {
      b1: {
        display: "= NULL",
        answers: ["= NULL"],
        hint: "Parametreyi opsiyonel hale getirmek için varsayılan NULL değeri verilir.",
        level: "normal"
      },
      b2: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Siparişleri müşteri ad/soyad bilgisiyle birleştirmek için kullanılır.",
        level: "normal"
      },
      b3: {
        display: "ON",
        answers: ["ON"],
        hint: "JOIN koşulunu belirten anahtar kelimedir.",
        level: "hard"
      },
      b4: {
        display: "IS NULL",
        answers: ["IS NULL"],
        hint: "NULL karşılaştırması daima IS NULL ile yapılır.",
        level: "normal"
      },
      b5: {
        display: ">=",
        answers: [">="],
        hint: "Minimum kargo ücreti koşulu için büyük-eşit operatörü kullanılır.",
        level: "hard"
      },
      b6: {
        display: "DESC",
        answers: ["DESC"],
        hint: "En yeni siparişleri üstte göstermek için azalan sıralama seçilir.",
        level: "normal"
      },
      b7: {
        display: "@MinKargo = 40",
        answers: ["@MinKargo = 40", "@MinKargo=40", "@MinKargo = 40.00"],
        hint: "Yalnızca ikinci parametreyi adlandırılmış parametre olarak geçiririz (ör. @MinKargo = 40).",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-3",
    source: "orta-focus",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 3 (SP-4 Benzeri): Kategori Özeti (OUTPUT ile Çoklu Değer)",
    promptHtml:
      "<code>OUTPUT</code> parametresi kullanarak bir kategorideki toplam ürün sayısını ve ortalama birim fiyatı dışarı döndüren <code>dbo.usp_KategoriOzet</code> yordamını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_KategoriOzet
    @KategoriID INT,
    @UrunSayisi INT {{b1}},
    @OrtalamaFiyat DECIMAL(10,2) {{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        @UrunSayisi = {{b3}},
        @OrtalamaFiyat = {{b4}}(AVG(BirimFiyat), 0)
    FROM dbo.Urunler
    WHERE KategoriID = @KategoriID;
END;
GO

{{b5}} @Sayi INT, @Ort DECIMAL(10,2);
EXEC dbo.usp_KategoriOzet @KategoriID = 1, @UrunSayisi = @Sayi {{b6}}, @OrtalamaFiyat = @Ort {{b7}};
SELECT @Sayi AS UrunSayisi, @Ort AS OrtalamaFiyat;`,
    blanks: {
      b1: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Dışarıya değer döndüren ilk çıkış parametresi anahtar kelimesi.",
        level: "normal"
      },
      b2: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "İkinci çıkış parametresi için de OUTPUT zorunludur.",
        level: "hard"
      },
      b3: {
        display: "COUNT(*)",
        answers: ["COUNT(*)"],
        hint: "Kategorideki toplam ürün satır sayısını hesaplar.",
        level: "normal"
      },
      b4: {
        display: "ISNULL",
        answers: ["ISNULL", "COALESCE"],
        hint: "Kategoride hiç ürün yoksa AVG NULL döner; bunu 0 yapar.",
        level: "normal"
      },
      b5: {
        display: "DECLARE",
        answers: ["DECLARE"],
        hint: "OUTPUT değerlerini tutacak yerel değişkenleri tanımlama komutu.",
        level: "normal"
      },
      b6: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "EXEC çağrısında OUTPUT yazılmazsa @Sayi NULL kalır!",
        level: "normal"
      },
      b7: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Her çıkış parametresi çağrıda da OUTPUT ile işaretlenmelidir.",
        level: "hard"
      }
    }
  },
  {
    id: "ORTA-4",
    source: "orta-focus",
    topic: "SP",
    topicLabel: "1 • Stored Procedure",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 4 (SP-4 Benzeri): Ürün Satış Özeti (OUTPUT)",
    promptHtml:
      "<code>dbo.SiparisDetay</code> üzerinden bir ürünün toplam satılan adedini ve toplam cirosunu <code>OUTPUT</code> ile döndüren <code>dbo.usp_UrunSatisOzet</code> yordamını tamamlayınız.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_UrunSatisOzet
    @UrunID INT,
    @ToplamAdet INT {{b1}},
    @ToplamCiro DECIMAL(14,2) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        @ToplamAdet = {{b2}}(SUM(Adet), 0),
        @ToplamCiro = ISNULL({{b3}}(Adet * BirimFiyat), 0)
    FROM dbo.SiparisDetay
    {{b4}} UrunID = @UrunID;
END;
GO

{{b5}} @Adet INT, @Ciro DECIMAL(14,2);
EXEC dbo.usp_UrunSatisOzet @UrunID = 1, @ToplamAdet = @Adet {{b6}}, @ToplamCiro = @Ciro {{b7}};
SELECT @Adet AS ToplamAdet, @Ciro AS ToplamCiro;`,
    blanks: {
      b1: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Toplam adedi prosedür dışına döndürmek için OUTPUT yazılır.",
        level: "normal"
      },
      b2: {
        display: "ISNULL",
        answers: ["ISNULL", "COALESCE"],
        hint: "Hiç satışı olmayan üründe SUM sonucu NULL olur; ISNULL bunu 0'a çevirir.",
        level: "normal"
      },
      b3: {
        display: "SUM",
        answers: ["SUM"],
        hint: "Satır bazlı (Adet * BirimFiyat) tutarlarını toplamak için kullanılır.",
        level: "normal"
      },
      b4: {
        display: "WHERE",
        answers: ["WHERE"],
        hint: "Sadece belirtilen @UrunID satırlarını filtreler.",
        level: "hard"
      },
      b5: {
        display: "DECLARE",
        answers: ["DECLARE"],
        hint: "Dönen değerleri yakalamak için değişken tanımlama komutu.",
        level: "normal"
      },
      b6: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "Çağrı anında da OUTPUT belirtilmezse değer değişkene aktarılmaz.",
        level: "normal"
      },
      b7: {
        display: "OUTPUT",
        answers: ["OUTPUT", "OUT"],
        hint: "İkinci çıkış parametresi çağrısında da OUTPUT yazılır.",
        level: "hard"
      }
    }
  },
  {
    id: "ORTA-5",
    source: "orta-focus",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 5 (UDF-3 Benzeri): Şehre Göre Bakiyeli Müşteriler (ITVF)",
    promptHtml:
      "Girilen <code>@Sehir</code> değerine ait bakiyesi 0'dan büyük müşterileri döndüren <code>dbo.fn_SehreGoreMusteriler</code> Inline TVF'ini tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_SehreGoreMusteriler (@Sehir NVARCHAR(50))
{{b1}} {{b2}}
AS
{{b3}} (
    SELECT MusteriID, Ad, Soyad, Bakiye
    FROM dbo.Musteriler
    WHERE Sehir = @Sehir {{b4}} Bakiye {{b5}} 0
);
GO

SELECT * {{b6}} dbo.fn_SehreGoreMusteriler(N'Ordu');`,
    blanks: {
      b1: {
        display: "RETURNS",
        answers: ["RETURNS"],
        hint: "Fonksiyon başlığında dönüş tipini bildirirken s'li RETURNS yazılır.",
        level: "hard"
      },
      b2: {
        display: "TABLE",
        answers: ["TABLE"],
        hint: "Inline TVF'te kolon listesi olmadan doğrudan TABLE döndürülür.",
        level: "normal"
      },
      b3: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Inline TVF'te BEGIN...END yoktur; tek RETURN (SELECT ...) ifadesi kullanılır.",
        level: "normal"
      },
      b4: {
        display: "AND",
        answers: ["AND"],
        hint: "Hem şehir eşleşmeli hem bakiye 0'dan büyük olmalıdır.",
        level: "normal"
      },
      b5: {
        display: ">",
        answers: [">"],
        hint: "Bakiyesi sıfırdan kesin büyük müşteriler isteniyor.",
        level: "hard"
      },
      b6: {
        display: "FROM",
        answers: ["FROM"],
        hint: "Tablo döndüren fonksiyonlar (TVF) FROM sonrasında tablo gibi çağrılır.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-6",
    source: "orta-focus",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 6 (UDF-3 Benzeri): Fiyat Aralığındaki Aktif Ürünler (ITVF)",
    promptHtml:
      "<code>@MinFiyat</code> ve <code>@MaxFiyat</code> aralığındaki aktif ürünleri tablo olarak döndüren <code>dbo.fn_FiyatAraligiUrunler</code> Inline TVF'ini tamamlayınız.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_FiyatAraligiUrunler (
    @MinFiyat DECIMAL(10,2),
    @MaxFiyat DECIMAL(10,2)
)
RETURNS {{b1}}
AS
{{b2}} (
    SELECT UrunID, UrunAdi, BirimFiyat, StokMiktari
    FROM dbo.Urunler
    WHERE BirimFiyat {{b3}} @MinFiyat AND @MaxFiyat
      {{b4}} AktifMi = {{b5}}
);
GO

SELECT * {{b6}} dbo.fn_FiyatAraligiUrunler(2000, 20000);`,
    blanks: {
      b1: {
        display: "TABLE",
        answers: ["TABLE"],
        hint: "Inline Table-Valued Function dönüş tipi TABLE'dır.",
        level: "normal"
      },
      b2: {
        display: "RETURN",
        answers: ["RETURN"],
        hint: "Inline TVF gövdesi tek bir RETURN (SELECT ...) ifadesidir.",
        level: "normal"
      },
      b3: {
        display: "BETWEEN",
        answers: ["BETWEEN"],
        hint: "İki sınır değeri (dahil) arasındaki aralığı ifade eden SQL operatörü.",
        level: "normal"
      },
      b4: {
        display: "AND",
        answers: ["AND"],
        hint: "Fiyat aralığına ek olarak ürünün aktif olması da zorunludur.",
        level: "hard"
      },
      b5: {
        display: "1",
        answers: ["1"],
        hint: "BIT tipinde aktif (true) değeri 1'dir.",
        level: "hard"
      },
      b6: {
        display: "FROM",
        answers: ["FROM"],
        hint: "TVF sonuç kümesi FROM yan tümcesinde tablo gibi kullanılır.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-7",
    source: "orta-focus",
    topic: "UDF",
    topicLabel: "2 • UDF (Fonksiyonlar)",
    difficulty: "ORTA",
    kind: "theory",
    title: "Orta Odak 7 (UDF-4 Benzeri): Büyük Tabloda TVF Performans Seçimi",
    promptHtml:
      "Büyük tablolarda neden Multi-Statement TVF yerine Inline TVF tercih edildiğini özetleyen boşlukları doldurunuz.",
    template: `• 100.000+ satırlı rapor sorgusunda {{b1}} kullanılmalıdır; çünkü tek bir {{b2}} ifadesi içerir ve SQL Server Query Optimizer sorguyu ana sorguyla birleştirip (inline edip) {{b3}} doğrudan kullanabilir.
• {{b4}} ise BEGIN...END içinde bir {{b5}} (@Tablo) doldurur. Bu değişken için {{b6}} tutulmadığından motor satır sayısını yanlış tahmin eder ve kötü {{b7}} üretebilir.`,
    blanks: {
      b1: {
        display: "Inline TVF",
        answers: ["Inline TVF", "ITVF"],
        hint: "Büyük tablolarda performans için her zaman tercih edilen TVF türü.",
        level: "normal"
      },
      b2: {
        display: "RETURN (SELECT ...)",
        answers: ["RETURN (SELECT ...)", "RETURN (SELECT)", "SELECT"],
        hint: "Inline TVF'in tek ifadelik yapısı.",
        level: "hard"
      },
      b3: {
        display: "indeksleri",
        answers: ["indeksleri", "indeks", "index"],
        hint: "Ana sorguyla birleştiği için tablonun mevcut hızlandırma yapılarını kullanır.",
        level: "normal"
      },
      b4: {
        display: "Multi-Statement TVF",
        answers: ["Multi-Statement TVF", "MSTVF", "Multi Statement TVF"],
        hint: "Tablo değişkeni dolduran çok satırlı TVF türü.",
        level: "normal"
      },
      b5: {
        display: "tablo değişkeni",
        answers: ["tablo değişkeni", "tablo degiskeni", "@Tablo"],
        hint: "Multi-Statement TVF içinde doldurulan bellek/geçici tablo değişkeni.",
        level: "normal"
      },
      b6: {
        display: "istatistik",
        answers: ["istatistik", "statistics"],
        hint: "Query Optimizer'ın doğru plan seçmek için ihtiyaç duyduğu veri dağılım bilgisi.",
        level: "normal"
      },
      b7: {
        display: "Execution Plan",
        answers: ["Execution Plan", "yürütme planı"],
        hint: "İstatistik eksikliğinden dolayı bozulan sorgu yürütme planı.",
        level: "hard"
      }
    }
  },
  {
    id: "ORTA-8",
    source: "orta-focus",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 8 (IDX-3 Benzeri): Musteriler Tablosu Covering Index",
    promptHtml:
      "<code>dbo.Musteriler</code> tablosunda şehre göre bakiye sorgulayan aşağıdaki sorguda Key Lookup maliyetini sıfırlayacak Covering Index'i tamamlayınız.",
    template: `-- İlgili sorgu (MusteriID PK/Clustered olduğu için zaten yaprak seviyesinde bulunur!):
SELECT MusteriID, Ad, Soyad, Bakiye
FROM dbo.Musteriler
WHERE Sehir = N'Ordu';

-- Covering Index:
CREATE {{b1}} INDEX IX_Musteriler_Sehir_Covering
{{b2}} dbo.Musteriler ({{b3}} {{b4}})
{{b5}} ({{b6}});
GO`,
    blanks: {
      b1: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "Tabloda PK zaten Clustered Index olduğu için yeni indeks Non-Clustered kurulur.",
        level: "normal"
      },
      b2: {
        display: "ON",
        answers: ["ON"],
        hint: "İndeksin kurulacağı tabloyu belirten anahtar kelime.",
        level: "hard"
      },
      b3: {
        display: "Sehir",
        answers: ["Sehir"],
        hint: "WHERE şartında aranan kolon indeksin anahtar (key) kolonu olur.",
        level: "normal"
      },
      b4: {
        display: "ASC",
        answers: ["ASC"],
        hint: "Varsayılan artan sıralama yönü.",
        level: "hard"
      },
      b5: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Sadece SELECT'te okunan kolonları yaprak seviyesine ekleyip Key Lookup'ı sıfırlar.",
        level: "normal"
      },
      b6: {
        display: "Ad, Soyad, Bakiye",
        answers: ["Ad, Soyad, Bakiye", "Ad,Soyad,Bakiye"],
        hint: "MusteriID PK olduğu için hariç bırakılır; SELECT'teki diğer 3 kolon INCLUDE edilir.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-9",
    source: "orta-focus",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 9 (IDX-3 Benzeri): SiparisDetay Tablosu Covering Index",
    promptHtml:
      "20.000 satırlı <code>dbo.SiparisDetay</code> tablosunda ürüne göre satışları çeken sorgu için Key Lookup yapmayan Covering Index'i tamamlayınız.",
    template: `-- İlgili sorgu (DetayID PK olduğu için otomatik yaprakta bulunur):
SELECT DetayID, SiparisID, Adet, BirimFiyat
FROM dbo.SiparisDetay
WHERE UrunID = 1;

-- Covering Index:
CREATE {{b1}} INDEX IX_SiparisDetay_Urun_Covering
ON dbo.SiparisDetay ({{b2}} ASC)
{{b3}} ({{b4}}, {{b5}}, {{b6}});
GO`,
    blanks: {
      b1: {
        display: "NONCLUSTERED",
        answers: ["NONCLUSTERED"],
        hint: "İkincil fihrist indeksleri Non-Clustered olarak tanımlanır.",
        level: "normal"
      },
      b2: {
        display: "UrunID",
        answers: ["UrunID"],
        hint: "WHERE şartında filtrelenen anahtar kolon.",
        level: "normal"
      },
      b3: {
        display: "INCLUDE",
        answers: ["INCLUDE"],
        hint: "Eksik kolonları yaprağa ekleyerek Clustered Index'e geri dönüşü (Key Lookup) sıfırlar.",
        level: "normal"
      },
      b4: {
        display: "SiparisID",
        answers: ["SiparisID"],
        hint: "SELECT listesinde olup WHERE'de olmayan ilk kolon.",
        level: "normal"
      },
      b5: {
        display: "Adet",
        answers: ["Adet"],
        hint: "SELECT listesindeki miktar kolonu.",
        level: "hard"
      },
      b6: {
        display: "BirimFiyat",
        answers: ["BirimFiyat"],
        hint: "SELECT listesindeki fiyat kolonu.",
        level: "hard"
      }
    }
  },
  {
    id: "ORTA-10",
    source: "orta-focus",
    topic: "IDX",
    topicLabel: "3 • Index Mimarisi",
    difficulty: "ORTA",
    kind: "theory",
    title: "Orta Odak 10 (IDX-4 Benzeri): Siparisler Bileşik İndeksinde En Sol Kolon",
    promptHtml:
      "<code>CREATE INDEX IX_Siparis_Musteri_Tarih ON dbo.Siparisler (MusteriID, SiparisTarihi);</code> indeksinde yalnızca tarihe göre filtreleme yapılmasının sonucunu doldurunuz.",
    template: `{{b1}} Kuralı (Left-Most Prefix Rule): Bu B-Tree ağacı önce {{b2}}'ye, aynı müşteri içinde ise {{b3}}'ne göre sıralıdır. WHERE SiparisTarihi >= '2026-01-01' sorgusunda ilk kolon filtrede olmadığı için motor {{b4}} yapamaz ve tüm yaprak sayfaları baştan sona taramak ({{b5}}) zorunda kalır. Filtreye {{b2}} eklenirse doğrudan {{b4}} çalışır.`,
    blanks: {
      b1: {
        display: "En Sol Kolon",
        answers: ["En Sol Kolon", "En Sol Kolon Kuralı", "Left-Most Prefix"],
        hint: "Bileşik indekste ilk kolondan başlamadan Seek yapılamayacağını söyleyen kural.",
        level: "normal"
      },
      b2: {
        display: "MusteriID",
        answers: ["MusteriID"],
        hint: "IX_Siparis_Musteri_Tarih (MusteriID, SiparisTarihi) indeksindeki ilk (en sol) kolon.",
        level: "normal"
      },
      b3: {
        display: "SiparisTarihi",
        answers: ["SiparisTarihi"],
        hint: "Aynı müşterinin siparişlerini kendi içinde sıralayan ikinci kolon.",
        level: "hard"
      },
      b4: {
        display: "Index Seek",
        answers: ["Index Seek"],
        hint: "B-Tree ağacında doğrudan hedefe atlayan hızlı arama operatörü.",
        level: "normal"
      },
      b5: {
        display: "Index Scan",
        answers: ["Index Scan"],
        hint: "Tüm indeks yaprak sayfalarının okunmasıyla sonuçlanan yavaş tarama.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-11",
    source: "orta-focus",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 11 (TRG-3 Benzeri): Musteri Bakiye Değişim Logu (AFTER UPDATE)",
    promptHtml:
      "<code>dbo.Musteriler</code> tablosunda yalnızca <code>Bakiye</code> gerçekten değiştiğinde eski/yeni bakiyeyi ve kullanıcıyı <code>dbo.MusteriBakiyeLog</code> tablosuna yazan tetikleyiciyi tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_MusteriBakiyeDenetim
ON dbo.Musteriler
{{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF {{b2}}(Bakiye)
    BEGIN
        INSERT INTO dbo.MusteriBakiyeLog (MusteriID, EskiBakiye, YeniBakiye, DegistirenKullanici)
        SELECT i.MusteriID, {{b3}}, {{b4}}, {{b5}}
        FROM {{b6}} i
        INNER JOIN {{b7}} d ON i.MusteriID = d.MusteriID
        WHERE i.Bakiye {{b8}} d.Bakiye;
    END;
END;
GO`,
    blanks: {
      b1: {
        display: "AFTER UPDATE",
        answers: ["AFTER UPDATE", "FOR UPDATE"],
        hint: "Bakiye güncellemesi tamamlandıktan sonra log yazan tetikleyici tanımı.",
        level: "normal"
      },
      b2: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "Sorguda Bakiye kolonuna dokunulup dokunulmadığını kontrol eder.",
        level: "normal"
      },
      b3: {
        display: "d.Bakiye",
        answers: ["d.Bakiye"],
        hint: "Eski bakiye DELETED (d) sanal tablosundadır.",
        level: "normal"
      },
      b4: {
        display: "i.Bakiye",
        answers: ["i.Bakiye"],
        hint: "Yeni bakiye INSERTED (i) sanal tablosundadır.",
        level: "normal"
      },
      b5: {
        display: "SUSER_SNAME()",
        answers: ["SUSER_SNAME()", "SYSTEM_USER"],
        hint: "Değişikliği yapan SQL Server kullanıcı adını döndürür.",
        level: "normal"
      },
      b6: {
        display: "INSERTED",
        answers: ["INSERTED"],
        hint: "UPDATE sonrası yeni satır değerlerini tutan tablo.",
        level: "hard"
      },
      b7: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "UPDATE öncesi eski satır değerlerini tutan tablo.",
        level: "hard"
      },
      b8: {
        display: "<>",
        answers: ["<>", "!="],
        hint: "Aynı bakiyeyle yapılan gereksiz UPDATE'leri filtreler.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-12",
    source: "orta-focus",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 12 (TRG-3 Benzeri): Sipariş Durum Logu (AFTER UPDATE)",
    promptHtml:
      "<code>dbo.Siparisler</code> tablosunda <code>Durum</code> kolonu gerçekten değiştiğinde eski/yeni durumu <code>dbo.SiparisDurumLog</code> tablosuna kaydeden tetikleyiciyi tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_SiparisDurumDenetim
ON dbo.Siparisler
AFTER {{b1}}
AS
BEGIN
    SET NOCOUNT ON;
    IF {{b2}}(Durum)
    BEGIN
        INSERT INTO dbo.SiparisDurumLog (SiparisID, EskiDurum, YeniDurum, DegistirenKullanici)
        SELECT i.SiparisID, {{b3}}, {{b4}}, {{b5}}
        FROM INSERTED i
        {{b6}} DELETED d ON i.SiparisID = d.SiparisID
        WHERE i.Durum {{b7}} d.Durum;
    END;
END;
GO`,
    blanks: {
      b1: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "Durum değişikliği bir güncelleme işlemidir.",
        level: "normal"
      },
      b2: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "IF UPDATE(Durum) bloğu sadece Durum kolonu güncellendiğinde çalışır.",
        level: "normal"
      },
      b3: {
        display: "d.Durum",
        answers: ["d.Durum"],
        hint: "Güncelleme öncesi eski durum DELETED (d) tablosundadır.",
        level: "normal"
      },
      b4: {
        display: "i.Durum",
        answers: ["i.Durum"],
        hint: "Güncelleme sonrası yeni durum INSERTED (i) tablosundadır.",
        level: "normal"
      },
      b5: {
        display: "SUSER_SNAME()",
        answers: ["SUSER_SNAME()", "SYSTEM_USER"],
        hint: "İşlemi gerçekleştiren kullanıcıyı verir.",
        level: "hard"
      },
      b6: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Toplu güncellemelerde her siparişin eski ve yeni satırını Set-Based eşleştirir.",
        level: "normal"
      },
      b7: {
        display: "<>",
        answers: ["<>", "!="],
        hint: "Eski ve yeni durum birbirinden farklıysa log kaydı atılır.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-13",
    source: "orta-focus",
    topic: "TRG",
    topicLabel: "4 • Triggers",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 13 (TRG-4 Benzeri): Sipariş Soft-Delete (INSTEAD OF DELETE)",
    promptHtml:
      "<code>dbo.Siparisler</code> tablosundan fiziksel silme yapıldığında kaydı silmeyip <code>Durum = N'İptal'</code> olarak güncelleyen Soft-Delete tetikleyicisini tamamlayınız.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_SiparisSoftDelete
{{b1}} dbo.Siparisler
{{b2}}
AS
BEGIN
    SET NOCOUNT ON;
    {{b3}} s
    SET s.Durum = {{b4}}
    FROM dbo.Siparisler s
    {{b5}} {{b6}} d ON s.SiparisID = d.SiparisID;
END;
GO`,
    blanks: {
      b1: {
        display: "ON",
        answers: ["ON"],
        hint: "Trigger'ın tanımlandığı tabloyu belirten anahtar kelime.",
        level: "hard"
      },
      b2: {
        display: "INSTEAD OF DELETE",
        answers: ["INSTEAD OF DELETE"],
        hint: "Fiziksel silmeyi engelleyip yerine UPDATE çalıştırmak için kullanılır.",
        level: "normal"
      },
      b3: {
        display: "UPDATE",
        answers: ["UPDATE"],
        hint: "Silme yerine siparişin durumunu günceller.",
        level: "normal"
      },
      b4: {
        display: "N'İptal'",
        answers: ["N'İptal'", "N'Iptal'"],
        hint: "Siparişin pasife/iptale alındığını gösteren Türkçe NVARCHAR değer.",
        level: "normal"
      },
      b5: {
        display: "INNER JOIN",
        answers: ["INNER JOIN", "JOIN"],
        hint: "Tek seferde birden fazla sipariş silinse de hepsini yakalayan Set-Based eşleştirme.",
        level: "normal"
      },
      b6: {
        display: "DELETED",
        answers: ["DELETED"],
        hint: "DELETE komutunda silinmek istenen satırlar DELETED tablosunda bekler.",
        level: "normal"
      }
    }
  },
  {
    id: "ORTA-14",
    source: "orta-focus",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "theory",
    title: "Orta Odak 14 (TRN-3 Benzeri): Bakiye Transferinde Dirty Read Senaryosu",
    promptHtml:
      "Eşzamanlı bakiye raporlama sırasında yaşanan <strong>Dirty Read</strong> senaryosundaki boşlukları doldurunuz.",
    template: `Bir işlem Ali'nin bakiyesinden 5.000 ₺ düşüp henüz {{b1}} etmeden önce, başka bir rapor sorgusu {{b2}} ({{b3}}) kullandığı için bu geçici bakiyeyi okur. Bu anomaliye {{b4}} denir. İlk işlem bir hata nedeniyle {{b5}} yaparsa rapor gerçekte hiç olmamış bir bakiyeyi göstermiş olur; bu yüzden finansal ekranlarda {{b6}} kullanılmamalıdır.`,
    blanks: {
      b1: {
        display: "COMMIT",
        answers: ["COMMIT"],
        hint: "Değişikliği kalıcı olarak onaylayan transaction komutu.",
        level: "normal"
      },
      b2: {
        display: "READ UNCOMMITTED",
        answers: ["READ UNCOMMITTED"],
        hint: "Onaylanmamış veriyi okumaya izin veren izolasyon seviyesi.",
        level: "normal"
      },
      b3: {
        display: "WITH (NOLOCK)",
        answers: ["WITH (NOLOCK)", "NOLOCK", "WITH(NOLOCK)"],
        hint: "Sorgu içinde kilitleri yok sayan tablo ipucu.",
        level: "normal"
      },
      b4: {
        display: "Dirty Read",
        answers: ["Dirty Read", "Kirli Okuma"],
        hint: "Henüz onaylanmamış geçici veriyi okuma anomalisi.",
        level: "normal"
      },
      b5: {
        display: "ROLLBACK",
        answers: ["ROLLBACK"],
        hint: "İlk işlemi iptal edip bakiyeyi eski haline döndüren komut.",
        level: "normal"
      },
      b6: {
        display: "NOLOCK",
        answers: ["NOLOCK", "WITH (NOLOCK)"],
        hint: "Finansal ve muhasebe sorgularında tehlikeli olan tablo ipucu.",
        level: "hard"
      }
    }
  },
  {
    id: "ORTA-15",
    source: "orta-focus",
    topic: "TRN",
    topicLabel: "5 • Transaction",
    difficulty: "ORTA",
    kind: "code",
    title: "Orta Odak 15 (TRN-4 Benzeri): İç İçe Transaction ve @@TRANCOUNT İzleme",
    promptHtml:
      "İç içe (Nested) 2 transaction başlatıldığında içteki <code>COMMIT</code> ve dıştaki <code>ROLLBACK</code> sonrasında <code>@@TRANCOUNT</code> değerlerini doldurunuz.",
    template: `{{b1}};                    -- @@TRANCOUNT = 1
INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (N'Dış Kategori');

    {{b2}};                -- @@TRANCOUNT = 2
    INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (N'İç Kategori');
    {{b3}};             -- Sadece sayacı düşürür: @@TRANCOUNT = {{b4}}

{{b5}};                 -- Tüm ağacı iptal eder: @@TRANCOUNT = {{b6}}
SELECT {{b7}} AS SonTranCount;`,
    blanks: {
      b1: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "Dıştaki transaction'ı başlatır (sayaç 0 -> 1).",
        level: "normal"
      },
      b2: {
        display: "BEGIN TRANSACTION",
        answers: ["BEGIN TRANSACTION", "BEGIN TRAN"],
        hint: "İçteki ikinci transaction'ı başlatır (sayaç 1 -> 2).",
        level: "hard"
      },
      b3: {
        display: "COMMIT TRANSACTION",
        answers: ["COMMIT TRANSACTION", "COMMIT TRAN", "COMMIT"],
        hint: "İçteki onay sadece sayacı 2'den 1'e indirir, veriyi diske mühürlemez.",
        level: "normal"
      },
      b4: {
        display: "1",
        answers: ["1"],
        hint: "İçteki COMMIT sonrası sayaç 2 - 1 = 1 olur.",
        level: "normal"
      },
      b5: {
        display: "ROLLBACK TRANSACTION",
        answers: ["ROLLBACK TRANSACTION", "ROLLBACK TRAN", "ROLLBACK"],
        hint: "En dıştaki geri alma içteki COMMIT edilmiş ekleme dahil HER ŞEYİ siler.",
        level: "normal"
      },
      b6: {
        display: "0",
        answers: ["0"],
        hint: "ROLLBACK sonrası açık transaction sayısı tek seferde 0'a sıfırlanır.",
        level: "normal"
      },
      b7: {
        display: "@@TRANCOUNT",
        answers: ["@@TRANCOUNT"],
        hint: "Aktif iç içe transaction sayısını döndüren sistem değişkeni.",
        level: "normal"
      }
    }
  }
];
