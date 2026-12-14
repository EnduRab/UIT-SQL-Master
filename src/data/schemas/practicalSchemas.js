/**
 * Practical Exam Schemas (Đề thi Thực hành UIT):
 * 1. QLCS - Quản lý Ca sĩ (HK1 2023-2024)
 * 2. QLPT - Quản lý Cho thuê Phòng trọ (HK1 2024-2025: Đề 101, 102, 201, 202)
 * 3. QLKB - Quản lý Khám bệnh (HK1 2024-2025: Đề 301, 302)
 */

export const QLCS_SCHEMA = {
  id: 'QLCS',
  name: 'Quản lý Ca sĩ (QLCS)',
  shortName: 'QL Ca sĩ',
  examInfo: 'Thực hành HK1 (2023–2024) – Đề số 2',
  description: 'Lưu trữ thông tin ca sĩ, nhạc sĩ sáng tác (tác giả), bài hát và lịch trình diễn tại các sân khấu.',
  tables: [
    {
      name: 'CASI',
      description: 'Lưu trữ thông tin ca sĩ',
      columns: [
        { name: 'MaCS', type: 'char(5)', pk: true, desc: 'Mã ca sĩ' },
        { name: 'HoTen', type: 'varchar(30)', desc: 'Họ tên ca sĩ' },
        { name: 'NgaySinh', type: 'smalldatetime', desc: 'Ngày sinh' },
        { name: 'SoDT', type: 'varchar(15)', desc: 'Số điện thoại' },
      ],
    },
    {
      name: 'TACGIA',
      description: 'Lưu trữ thông tin tác giả / nhạc sĩ',
      columns: [
        { name: 'MaTG', type: 'char(5)', pk: true, desc: 'Mã tác giả' },
        { name: 'HoTen', type: 'varchar(20)', desc: 'Họ tên nhạc sĩ' },
        { name: 'NgSinh', type: 'smalldatetime', desc: 'Ngày sinh' },
        { name: 'SoDT', type: 'int', desc: 'Số điện thoại' },
      ],
    },
    {
      name: 'BAIHAT',
      description: 'Lưu trữ thông tin bài hát',
      columns: [
        { name: 'MaBH', type: 'char(5)', pk: true, desc: 'Mã bài hát' },
        { name: 'TenBH', type: 'varchar(25)', desc: 'Tên bài hát' },
        { name: 'NgayST', type: 'smalldatetime', desc: 'Ngày sáng tác' },
        { name: 'MaTG', type: 'char(5)', fk: 'TACGIA(MaTG)', desc: 'Mã tác giả sáng tác' },
      ],
    },
    {
      name: 'LICHDIEN',
      description: 'Lưu trữ lịch biểu diễn bài hát của ca sĩ',
      columns: [
        { name: 'NgayDien', type: 'smalldatetime', pk: true, desc: 'Ngày diễn' },
        { name: 'MaCS', type: 'char(5)', pk: true, fk: 'CASI(MaCS)', desc: 'Mã ca sĩ' },
        { name: 'MaBH', type: 'char(5)', pk: true, fk: 'BAIHAT(MaBH)', desc: 'Mã bài hát' },
        { name: 'DiaDiem', type: 'varchar(50)', desc: 'Địa điểm biểu diễn' },
        { name: 'TenSK', type: 'varchar(20)', desc: 'Tên sân khấu' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE CASI (
      MaCS TEXT PRIMARY KEY,
      HoTen TEXT,
      NgaySinh TEXT,
      SoDT TEXT
    );
    CREATE TABLE TACGIA (
      MaTG TEXT PRIMARY KEY,
      HoTen TEXT,
      NgSinh TEXT,
      SoDT INTEGER
    );
    CREATE TABLE BAIHAT (
      MaBH TEXT PRIMARY KEY,
      TenBH TEXT,
      NgayST TEXT,
      MaTG TEXT,
      FOREIGN KEY (MaTG) REFERENCES TACGIA(MaTG)
    );
    CREATE TABLE LICHDIEN (
      NgayDien TEXT,
      MaCS TEXT,
      MaBH TEXT,
      DiaDiem TEXT,
      TenSK TEXT,
      PRIMARY KEY (NgayDien, MaCS, MaBH),
      FOREIGN KEY (MaCS) REFERENCES CASI(MaCS),
      FOREIGN KEY (MaBH) REFERENCES BAIHAT(MaBH)
    );
  `,
  sampleSeedSql: `
    INSERT INTO CASI VALUES
      ('CS01', 'Tạ Minh Tâm', '1960-07-15', '0901112222'),
      ('CS02', 'Hồng Nhung', '1970-03-15', '0902223333'),
      ('CS03', 'Khánh Ly', '1945-03-06', '0903334444'),
      ('CS04', 'Trọng Tấn', '1976-01-19', '0904445555'),
      ('CS05', 'Mỹ Linh', '1975-08-19', '0905556666');

    INSERT INTO TACGIA VALUES
      ('TG01', 'Trịnh Công Sơn', '1939-02-28', 912345678),
      ('TG02', 'Văn Cao', '1923-11-15', 923456789),
      ('TG03', 'Hoàng Quý', '1920-08-12', 934567890),
      ('TG04', 'Phạm Duy', '1921-10-05', 945678901);

    INSERT INTO BAIHAT VALUES
      ('BH01', 'Nối vòng tay lớn', '1968-04-10', 'TG01'),
      ('BH02', 'Diễm xưa', '1960-05-20', 'TG01'),
      ('BH03', 'Một cõi đi về', '1992-09-12', 'TG01'),
      ('BH04', 'Như một lời chia tay', '1995-11-03', 'TG01'),
      ('BH05', 'Mùa xuân đầu tiên', '1976-02-01', 'TG02'),
      ('BH06', 'Tiến quân ca', '1944-11-10', 'TG02'),
      ('BH07', 'Cô láng giềng', '1942-06-15', 'TG03');

    INSERT INTO LICHDIEN VALUES
      ('2021-09-26', 'CS01', 'BH01', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS01', 'BH05', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS02', 'BH03', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS02', 'BH04', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS03', 'BH02', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS03', 'BH03', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2022-04-01', 'CS03', 'BH01', 'Đà Lạt', 'Quảng trường Lâm Viên'),
      ('2022-04-01', 'CS03', 'BH04', 'Đà Lạt', 'Quảng trường Lâm Viên'),
      ('2023-12-22', 'CS04', 'BH05', 'Nam Từ Liêm, Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS04', 'BH06', 'Nam Từ Liêm, Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS01', 'BH06', 'Nam Từ Liêm, Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS01', 'BH07', 'Nam Từ Liêm, Hà Nội', 'sân vận động Mỹ Đình Hà Nội');
  `,
  hiddenSeedSql: `
    INSERT INTO CASI VALUES
      ('CS01', 'Tạ Minh Tâm', '1960-07-15', '0901112222'),
      ('CS02', 'Hồng Nhung', '1970-03-15', '0902223333'),
      ('CS03', 'Khánh Ly', '1945-03-06', '0903334444'),
      ('CS04', 'Trọng Tấn', '1976-01-19', '0904445555'),
      ('CS05', 'Mỹ Linh', '1975-08-19', '0905556666'),
      ('CS06', 'Quang Dũng', '1975-08-08', '0906667777');

    INSERT INTO TACGIA VALUES
      ('TG01', 'Trịnh Công Sơn', '1939-02-28', 912345678),
      ('TG02', 'Văn Cao', '1923-11-15', 923456789),
      ('TG03', 'Hoàng Quý', '1920-08-12', 934567890);

    INSERT INTO BAIHAT VALUES
      ('BH01', 'Nối vòng tay lớn', '1968-04-10', 'TG01'),
      ('BH02', 'Diễm xưa', '1960-05-20', 'TG01'),
      ('BH03', 'Một cõi đi về', '1992-09-12', 'TG01'),
      ('BH04', 'Như một lời chia tay', '1995-11-03', 'TG01'),
      ('BH05', 'Mùa xuân đầu tiên', '1976-02-01', 'TG02'),
      ('BH06', 'Tiến quân ca', '1944-11-10', 'TG02'),
      ('BH07', 'Cô láng giềng', '1942-06-15', 'TG03'),
      ('BH08', 'Đồng đội', '1996-05-10', 'TG02');

    -- Gài bẫy: CS03 và CS06 đồng hạng hát 3 bài của Trịnh Công Sơn; CS02 hát cùng 1 bài hậu 1990 nhiều lần nhưng thiếu BH04
    INSERT INTO LICHDIEN VALUES
      ('2021-09-26', 'CS01', 'BH01', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS01', 'BH05', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS02', 'BH03', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2022-05-01', 'CS02', 'BH03', 'Quận 3, TP.HCM', 'Phòng trà Đồng Dao'),
      ('2021-09-26', 'CS03', 'BH02', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2021-09-26', 'CS03', 'BH03', 'Quận 1, TP.HCM', 'Nhà hát TP'),
      ('2022-04-01', 'CS03', 'BH04', 'Đà Lạt', 'Quảng trường'),
      ('2022-06-01', 'CS06', 'BH01', 'Hà Nội', 'Nhà hát Lớn'),
      ('2022-06-01', 'CS06', 'BH03', 'Hà Nội', 'Nhà hát Lớn'),
      ('2022-06-02', 'CS06', 'BH04', 'Hà Nội', 'Nhà hát Lớn'),
      ('2023-12-22', 'CS04', 'BH05', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS04', 'BH06', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS01', 'BH06', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS01', 'BH07', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
      ('2023-12-22', 'CS05', 'BH05', 'Hà Nội', 'Sân khấu Khác');
  `,
};

export const QLPT_SCHEMA = {
  id: 'QLPT',
  name: 'Quản lý Cho thuê Phòng trọ (QLPT)',
  shortName: 'QL Phòng trọ',
  examInfo: 'Thực hành HK1 (2024–2025) – Đề 101, 102, 201, 202',
  description: 'Lưu trữ thông tin phòng trọ, cư dân, hợp đồng thuê phòng, dịch vụ, phiếu tính tiền và chi tiết sử dụng dịch vụ.',
  tables: [
    {
      name: 'PHONGTRO',
      description: 'Lưu trữ thông tin Phòng trọ',
      columns: [
        { name: 'MaPT', type: 'char(5)', pk: true, desc: 'Mã phòng trọ' },
        { name: 'TenPT', type: 'nvarchar(50)', desc: 'Tên phòng trọ' },
        { name: 'DienTich', type: 'float', desc: 'Diện tích phòng trọ (m²)' },
        { name: 'LoaiPT', type: 'nvarchar(15)', desc: 'Loại phòng trọ (Kiot, Có gác xép, Không gác xép) – Đề 201/202' },
        { name: 'GiaPT', type: 'money', desc: 'Giá thuê phòng trọ (VNĐ)' },
        { name: 'TinhTrangPT', type: 'nvarchar(20)', desc: 'Tình trạng (Trống, Đã cho thuê)' },
      ],
    },
    {
      name: 'CUDAN',
      description: 'Lưu trữ thông tin Cư dân',
      columns: [
        { name: 'MaCD', type: 'char(5)', pk: true, desc: 'Mã cư dân' },
        { name: 'HoTen', type: 'nvarchar(50)', desc: 'Họ tên cư dân' },
        { name: 'CCCD', type: 'nvarchar(12)', desc: 'Số căn cước công dân' },
        { name: 'DiaChi', type: 'nvarchar(100)', desc: 'Địa chỉ thường trú' },
        { name: 'SoDT', type: 'varchar(15)', desc: 'Số điện thoại liên lạc' },
        { name: 'NgayThue', type: 'smalldatetime', desc: 'Ngày bắt đầu thuê phòng' },
        { name: 'TrangThaiCD', type: 'nvarchar(15)', desc: 'Trạng thái cư dân (Đang ở, Đã rời đi)' },
      ],
    },
    {
      name: 'HOPDONG',
      description: 'Lưu trữ thông tin Hợp đồng thuê phòng trọ',
      columns: [
        { name: 'MaHD', type: 'char(5)', pk: true, desc: 'Mã hợp đồng' },
        { name: 'MaCD', type: 'char(5)', fk: 'CUDAN(MaCD)', desc: 'Mã cư dân đại diện ký HĐ' },
        { name: 'MaPT', type: 'char(5)', fk: 'PHONGTRO(MaPT)', desc: 'Mã phòng trọ' },
        { name: 'NgayKy', type: 'smalldatetime', desc: 'Ngày ký hợp đồng' },
        { name: 'NgayHetHan', type: 'smalldatetime', desc: 'Ngày hết hạn hợp đồng' },
        { name: 'TrangThaiHD', type: 'nvarchar(20)', desc: 'Trạng thái HĐ (Đang thuê, Đã hết hạn, Đã hủy)' },
      ],
    },
    {
      name: 'DICHVU',
      description: 'Lưu trữ thông tin Dịch vụ',
      columns: [
        { name: 'MaDV', type: 'char(5)', pk: true, desc: 'Mã dịch vụ' },
        { name: 'TenDV', type: 'nvarchar(50)', desc: 'Tên dịch vụ (Điện, Nước, Internet,...)' },
        { name: 'DonGia', type: 'money', desc: 'Đơn giá dịch vụ (VNĐ)' },
      ],
    },
    {
      name: 'PHIEUTINHTIEN',
      description: 'Lưu trữ Phiếu tính tiền thuê phòng và các dịch vụ đã sử dụng',
      columns: [
        { name: 'MaPTT', type: 'char(5)', pk: true, desc: 'Mã phiếu tính tiền' },
        { name: 'MaHD', type: 'char(5)', fk: 'HOPDONG(MaHD)', desc: 'Mã hợp đồng' },
        { name: 'SoTienDichVu', type: 'money', desc: 'Số tiền của các dịch vụ đã sử dụng' },
        { name: 'SoTienThuePT', type: 'money', desc: 'Số tiền thuê phòng' },
        { name: 'TongTienTT', type: 'money', desc: 'Tổng tiền thanh toán = SoTienDichVu + SoTienThuePT' },
        { name: 'NgayTinhTien', type: 'smalldatetime', desc: 'Ngày tính tiền' },
        { name: 'TinhTrangTT', type: 'nvarchar(20)', desc: 'Tình trạng (Chưa thanh toán, Đã thanh toán)' },
        { name: 'PhuongThucTT', type: 'nvarchar(20)', desc: 'Phương thức (Chuyển khoản, Tiền mặt)' },
      ],
    },
    {
      name: 'CHITIETTTDV',
      description: 'Chi tiết các dịch vụ đã sử dụng trong phiếu tính tiền',
      columns: [
        { name: 'MaPTT', type: 'char(5)', pk: true, fk: 'PHIEUTINHTIEN(MaPTT)', desc: 'Mã phiếu tính tiền' },
        { name: 'MADV', type: 'char(5)', pk: true, fk: 'DICHVU(MaDV)', desc: 'Mã dịch vụ đã sử dụng' },
        { name: 'ChiSoDV', type: 'float', desc: 'Chỉ số dịch vụ đã sử dụng' },
        { name: 'ThanhTien', type: 'money', desc: 'Số tiền của dịch vụ đã sử dụng' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE PHONGTRO (
      MaPT TEXT PRIMARY KEY,
      TenPT TEXT,
      DienTich REAL,
      LoaiPT TEXT,
      GiaPT NUMERIC,
      TinhTrangPT TEXT
    );
    CREATE TABLE CUDAN (
      MaCD TEXT PRIMARY KEY,
      HoTen TEXT,
      CCCD TEXT,
      DiaChi TEXT,
      SoDT TEXT,
      NgayThue TEXT,
      TrangThaiCD TEXT
    );
    CREATE TABLE HOPDONG (
      MaHD TEXT PRIMARY KEY,
      MaCD TEXT,
      MaPT TEXT,
      NgayKy TEXT,
      NgayHetHan TEXT,
      TrangThaiHD TEXT,
      FOREIGN KEY (MaCD) REFERENCES CUDAN(MaCD),
      FOREIGN KEY (MaPT) REFERENCES PHONGTRO(MaPT)
    );
    CREATE TABLE DICHVU (
      MaDV TEXT PRIMARY KEY,
      TenDV TEXT,
      DonGia NUMERIC
    );
    CREATE TABLE PHIEUTINHTIEN (
      MaPTT TEXT PRIMARY KEY,
      MaHD TEXT,
      SoTienDichVu NUMERIC,
      SoTienThuePT NUMERIC,
      TongTienTT NUMERIC,
      NgayTinhTien TEXT,
      TinhTrangTT TEXT,
      PhuongThucTT TEXT,
      FOREIGN KEY (MaHD) REFERENCES HOPDONG(MaHD)
    );
    CREATE TABLE CHITIETTTDV (
      MaPTT TEXT,
      MADV TEXT,
      ChiSoDV REAL,
      ThanhTien NUMERIC,
      PRIMARY KEY (MaPTT, MADV),
      FOREIGN KEY (MaPTT) REFERENCES PHIEUTINHTIEN(MaPTT),
      FOREIGN KEY (MADV) REFERENCES DICHVU(MaDV)
    );
  `,
  sampleSeedSql: `
    INSERT INTO PHONGTRO VALUES
      ('PT001', 'Phòng Kiot A1', 40, 'Kiot', 6000000, 'Đã cho thuê'),
      ('PT002', 'Phòng Kiot A2', 40, 'Kiot', 5500000, 'Đã cho thuê'),
      ('PT003', 'Phòng Gác xép B1', 28, 'Có gác xép', 3500000, 'Đã cho thuê'),
      ('PT004', 'Phòng Tiêu chuẩn C1', 22, 'Không gác xép', 2800000, 'Đã cho thuê'),
      ('PT005', 'Phòng Tiêu chuẩn C2', 25, 'Không gác xép', 5200000, 'Trống'),
      ('PT006', 'Phòng Kiot Nhỏ', 18, 'Kiot', 3000000, 'Trống');

    INSERT INTO CUDAN VALUES
      ('CD001', 'Nguyễn Văn An', '079201001111', 'Quận 1, TP.HCM', '0901000111', '2023-01-10', 'Đang ở'),
      ('CD002', 'Trần Thị Bình', '079202002222', 'Thủ Đức, TP.HCM', '0902000222', '2024-01-05', 'Đang ở'),
      ('CD003', 'Lê Hoàng Cường', '079203003333', 'Bình Thạnh, TP.HCM', '0903000333', '2022-06-01', 'Đã rời đi'),
      ('CD004', 'Phạm Minh Dũng', '079204004444', 'Quận 7, TP.HCM', '0904000444', '2021-03-15', 'Đã rời đi'),
      ('CD005', 'Võ Ngọc Hà', '079205005555', 'Đà Nẵng', '0905000555', '2024-03-01', 'Đang ở');

    -- CD001 và CD002 cùng có nhiều HĐ nhất (3 HĐ); CD004 và CD005 cùng có ít HĐ nhất (1 HĐ)
    INSERT INTO HOPDONG VALUES
      ('HD001', 'CD001', 'PT001', '2024-01-10', '2024-12-31', 'Đang thuê'),
      ('HD002', 'CD001', 'PT002', '2024-02-01', '2024-11-30', 'Đã hết hạn'),
      ('HD003', 'CD001', 'PT003', '2024-03-01', '2025-03-01', 'Đang thuê'),
      ('HD004', 'CD002', 'PT004', '2024-01-15', '2024-08-15', 'Đã hết hạn'),
      ('HD005', 'CD002', 'PT005', '2024-04-01', '2024-10-01', 'Đã hết hạn'),
      ('HD006', 'CD002', 'PT006', '2023-05-01', '2023-12-31', 'Đã hết hạn'),
      ('HD007', 'CD003', 'PT003', '2022-06-01', '2023-06-01', 'Đã hết hạn'),
      ('HD008', 'CD003', 'PT004', '2023-07-01', '2024-07-01', 'Đã hết hạn'),
      ('HD009', 'CD004', 'PT005', '2021-03-15', '2021-12-15', 'Đã hết hạn'),
      ('HD010', 'CD005', 'PT001', '2024-05-01', '2025-05-01', 'Đang thuê');

    INSERT INTO DICHVU VALUES
      ('DV001', 'Điện', 4000),
      ('DV002', 'Nước', 20000),
      ('DV003', 'Rác', 30000),
      ('DV004', 'Internet', 120000),
      ('DV005', 'Giặt sấy trọn gói', 250000);

    INSERT INTO PHIEUTINHTIEN VALUES
      ('PT101', 'HD001', 640000, 6000000, 6640000, '2024-11-05', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT102', 'HD002', 300000, 5500000, 5800000, '2024-11-10', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT103', 'HD002', 260000, 5500000, 5760000, '2024-12-15', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT104', 'HD003', 200000, 3500000, 3700000, '2024-12-15', 'Đã thanh toán', 'Tiền mặt'),
      ('PT105', 'HD004', 94000, 2800000, 2894000, '2024-06-10', 'Đã thanh toán', 'Tiền mặt'),
      ('PT106', 'HD004', 78000, 2800000, 2878000, '2024-07-10', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT107', 'HD005', 300000, 5200000, 5500000, '2024-09-10', 'Chưa thanh toán', 'Chuyển khoản'),
      ('PT108', 'HD010', 220000, 6000000, 6220000, '2024-10-10', 'Đã thanh toán', 'Tiền mặt');

    INSERT INTO CHITIETTTDV VALUES
      -- PT101 dùng đủ DV001, DV002, DV003, DV004 (tất cả DV <= 150,000)
      ('PT101', 'DV001', 100, 400000),
      ('PT101', 'DV002', 4, 80000),
      ('PT101', 'DV003', 1, 30000),
      ('PT101', 'DV004', 1, 120000),
      -- PT102 (tháng 11 của HD002): DV001, DV002, DV004
      ('PT102', 'DV001', 35, 140000),
      ('PT102', 'DV002', 2, 40000),
      ('PT102', 'DV004', 1, 120000),
      -- PT103 (tháng 12 ngày 15/12/2024 của HD002): DV001, DV004 (DV001 & DV004 xuất hiện cả T11 và T12)
      ('PT103', 'DV001', 35, 140000),
      ('PT103', 'DV004', 1, 120000),
      -- PT104 (ngày 15/12/2024): DV002, DV004 -> DV004 (>10,000) có mặt ở tất cả PTT ngày 15/12/2024
      ('PT104', 'DV002', 4, 80000),
      ('PT104', 'DV004', 1, 120000),
      -- PT105 (Tiền mặt, >2tr): dùng tất cả DV <= 50,000 (DV001, DV002, DV003), mọi ChiSoDV < 5!
      ('PT105', 'DV001', 1, 4000),
      ('PT105', 'DV002', 3, 60000),
      ('PT105', 'DV003', 1, 30000),
      -- PT106 (của HD004): mọi ChiSoDV < 5, tổng Điện của HD004 = 1 + 2 = 3 (ít nhất trong các HĐ!)
      ('PT106', 'DV001', 2, 8000),
      ('PT106', 'DV002', 2, 40000),
      ('PT106', 'DV003', 1, 30000),
      -- PT107
      ('PT107', 'DV001', 45, 180000),
      ('PT107', 'DV004', 1, 120000),
      -- PT108 (của HD010 - CD005, có tổng TT > 5tr): Điện ChiSoDV = 25
      ('PT108', 'DV001', 25, 100000),
      ('PT108', 'DV004', 1, 120000);
  `,
  hiddenSeedSql: `
    INSERT INTO PHONGTRO VALUES
      ('PT001', 'Phòng Kiot A1', 40, 'Kiot', 6000000, 'Đã cho thuê'),
      ('PT002', 'Phòng Kiot A2', 40, 'Kiot', 5500000, 'Đã cho thuê'),
      ('PT003', 'Phòng Gác xép B1', 28, 'Có gác xép', 3500000, 'Đã cho thuê'),
      ('PT004', 'Phòng Tiêu chuẩn C1', 22, 'Không gác xép', 2800000, 'Đã cho thuê'),
      ('PT005', 'Phòng Tiêu chuẩn C2', 25, 'Không gác xép', 5200000, 'Trống'),
      ('PT006', 'Phòng Kiot Lớn A3', 35, 'Kiot', 4800000, 'Đã cho thuê');

    INSERT INTO CUDAN VALUES
      ('CD001', 'Nguyễn Văn An', '079201001111', 'Quận 1, TP.HCM', '0901000111', '2023-01-10', 'Đang ở'),
      ('CD002', 'Trần Thị Bình', '079202002222', 'Thủ Đức, TP.HCM', '0902000222', '2024-01-05', 'Đang ở'),
      ('CD003', 'Lê Hoàng Cường', '079203003333', 'Bình Thạnh, TP.HCM', '0903000333', '2022-06-01', 'Đã rời đi'),
      ('CD004', 'Phạm Minh Dũng', '079204004444', 'Quận 7, TP.HCM', '0904000444', '2021-03-15', 'Đã rời đi'),
      ('CD005', 'Võ Ngọc Hà', '079205005555', 'Đà Nẵng', '0905000555', '2024-03-01', 'Đang ở'),
      ('CD006', 'Đặng Quốc Khánh', '079206006666', 'Cần Thơ', '0906000666', '2024-06-01', 'Đang ở');

    -- CD001 và CD002 đồng hạng nhiều HĐ nhất (3 HĐ); CD004, CD005, CD006 đồng hạng ít HĐ nhất (1 HĐ)
    INSERT INTO HOPDONG VALUES
      ('HD001', 'CD001', 'PT001', '2024-01-10', '2024-12-31', 'Đang thuê'),
      ('HD002', 'CD001', 'PT002', '2024-02-01', '2024-11-30', 'Đã hết hạn'),
      ('HD003', 'CD001', 'PT003', '2024-03-01', '2025-03-01', 'Đang thuê'),
      ('HD004', 'CD002', 'PT004', '2024-01-15', '2024-08-15', 'Đã hết hạn'),
      ('HD005', 'CD002', 'PT005', '2024-04-01', '2024-10-01', 'Đã hết hạn'),
      ('HD006', 'CD002', 'PT006', '2024-05-01', '2025-05-01', 'Đang thuê'),
      ('HD007', 'CD003', 'PT003', '2022-06-01', '2023-06-01', 'Đã hết hạn'),
      ('HD008', 'CD003', 'PT004', '2023-07-01', '2024-07-01', 'Đã hết hạn'),
      ('HD009', 'CD004', 'PT005', '2021-03-15', '2021-12-15', 'Đã hết hạn'),
      ('HD010', 'CD005', 'PT001', '2024-05-01', '2025-05-01', 'Đang thuê'),
      ('HD011', 'CD006', 'PT003', '2024-06-01', '2025-06-01', 'Đang thuê');

    INSERT INTO DICHVU VALUES
      ('DV001', 'Điện', 4000),
      ('DV002', 'Nước', 20000),
      ('DV003', 'Rác', 30000),
      ('DV004', 'Internet', 120000),
      ('DV005', 'Giặt sấy trọn gói', 250000);

    INSERT INTO PHIEUTINHTIEN VALUES
      ('PT101', 'HD001', 640000, 6000000, 6640000, '2024-11-05', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT102', 'HD002', 300000, 5500000, 5800000, '2024-11-10', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT103', 'HD002', 260000, 5500000, 5760000, '2024-12-15', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT104', 'HD003', 200000, 3500000, 3700000, '2024-12-15', 'Đã thanh toán', 'Tiền mặt'),
      ('PT105', 'HD004', 94000, 2800000, 2894000, '2024-06-10', 'Đã thanh toán', 'Tiền mặt'),
      ('PT106', 'HD004', 78000, 2800000, 2878000, '2024-07-10', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT107', 'HD005', 4600000, 5200000, 9800000, '2024-09-10', 'Đã thanh toán', 'Chuyển khoản'),
      ('PT108', 'HD010', 220000, 6000000, 6220000, '2024-10-10', 'Đã thanh toán', 'Tiền mặt'),
      -- HD011 chỉ có 1 PTT đã thanh toán nhưng có chỉ số Điện = 3 (đồng hạng ít nhất với HD004!)
      ('PT109', 'HD011', 42000, 3500000, 3542000, '2024-08-10', 'Đã thanh toán', 'Tiền mặt');

    INSERT INTO CHITIETTTDV VALUES
      ('PT101', 'DV001', 100, 400000),
      ('PT101', 'DV002', 4, 80000),
      ('PT101', 'DV003', 1, 30000),
      ('PT101', 'DV004', 1, 120000),
      ('PT102', 'DV001', 35, 140000),
      ('PT102', 'DV002', 2, 40000),
      ('PT102', 'DV004', 1, 120000),
      ('PT103', 'DV001', 35, 140000),
      ('PT103', 'DV004', 1, 120000),
      ('PT104', 'DV002', 4, 80000),
      ('PT104', 'DV004', 1, 120000),
      ('PT105', 'DV001', 1, 4000),
      ('PT105', 'DV002', 3, 60000),
      ('PT105', 'DV003', 1, 30000),
      ('PT106', 'DV001', 2, 8000),
      ('PT106', 'DV002', 2, 40000),
      ('PT106', 'DV003', 1, 30000),
      ('PT107', 'DV001', 50, 200000),
      ('PT107', 'DV005', 1, 250000),
      ('PT108', 'DV001', 25, 100000),
      ('PT108', 'DV004', 1, 120000),
      ('PT109', 'DV001', 3, 12000),
      ('PT109', 'DV003', 1, 30000);
  `,
};

export const QLKB_SCHEMA = {
  id: 'QLKB',
  name: 'Quản lý Khám bệnh (QLKB)',
  shortName: 'QL Khám bệnh',
  examInfo: 'Thực hành HK1 (2024–2025) – Đề 301, 302',
  description: 'Lưu trữ thông tin bệnh nhân, bác sĩ, lượt khám bệnh, danh mục thuốc, đơn thuốc và chi tiết kê đơn.',
  tables: [
    {
      name: 'BENHNHAN',
      description: 'Lưu trữ thông tin Bệnh nhân',
      columns: [
        { name: 'MaBN', type: 'char(5)', pk: true, desc: 'Mã bệnh nhân' },
        { name: 'HoTenBN', type: 'nvarchar(50)', desc: 'Họ tên bệnh nhân' },
        { name: 'NgaySinh', type: 'smalldatetime', desc: 'Ngày tháng năm sinh' },
        { name: 'CCCD', type: 'nvarchar(12)', desc: 'Số căn cước công dân' },
        { name: 'SoBHYT', type: 'nvarchar(15)', desc: 'Số bảo hiểm y tế (NULL nếu không có BHYT)' },
        { name: 'BHYTChiTra', type: 'float', desc: 'Tỉ lệ chi phí do BHYT chi trả (0 đến 0.7)' },
        { name: 'DiaChi', type: 'nvarchar(100)', desc: 'Địa chỉ cư trú' },
      ],
    },
    {
      name: 'BACSI',
      description: 'Lưu trữ thông tin Bác sĩ',
      columns: [
        { name: 'MaBS', type: 'char(5)', pk: true, desc: 'Mã bác sĩ' },
        { name: 'HoTenBS', type: 'nvarchar(50)', desc: 'Họ tên bác sĩ' },
        { name: 'NgayBDLV', type: 'smalldatetime', desc: 'Ngày bắt đầu làm việc' },
        { name: 'ChuyenKhoa', type: 'nvarchar(50)', desc: 'Chuyên khoa công tác' },
      ],
    },
    {
      name: 'KHAMBENH',
      description: 'Lưu trữ thông tin Khám bệnh của bệnh nhân',
      columns: [
        { name: 'MaKB', type: 'char(5)', pk: true, desc: 'Mã khám bệnh' },
        { name: 'MaBN', type: 'char(5)', fk: 'BENHNHAN(MaBN)', desc: 'Mã bệnh nhân' },
        { name: 'MaBS', type: 'char(5)', fk: 'BACSI(MaBS)', desc: 'Mã bác sĩ' },
        { name: 'NgayKham', type: 'smalldatetime', desc: 'Ngày khám bệnh' },
        { name: 'TrieuChung', type: 'nvarchar(255)', desc: 'Triệu chứng của bệnh nhân' },
        { name: 'KetLuan', type: 'nvarchar(255)', desc: 'Kết luận của bác sĩ' },
        { name: 'TaiKham', type: 'int', desc: 'Thời gian tái khám (ngày)' },
      ],
    },
    {
      name: 'THUOC',
      description: 'Lưu trữ thông tin Thuốc',
      columns: [
        { name: 'MaThuoc', type: 'char(5)', pk: true, desc: 'Mã thuốc' },
        { name: 'TenThuoc', type: 'nvarchar(50)', desc: 'Tên thuốc' },
        { name: 'LoaiThuoc', type: 'nvarchar(50)', desc: 'Loại thuốc' },
        { name: 'DVT', type: 'nvarchar(20)', desc: 'Đơn vị tính (viên, hộp, lọ, vỉ)' },
        { name: 'DonGia', type: 'money', desc: 'Đơn giá của thuốc (VNĐ)' },
      ],
    },
    {
      name: 'DONTHUOC',
      description: 'Đơn thuốc của mỗi lần khám bệnh',
      columns: [
        { name: 'MaDT', type: 'char(5)', pk: true, desc: 'Mã đơn thuốc' },
        { name: 'MaKB', type: 'char(5)', fk: 'KHAMBENH(MaKB)', desc: 'Mã khám bệnh' },
        { name: 'TriGiaDT', type: 'money', desc: 'Trị giá đơn thuốc (trước BHYT)' },
        { name: 'BHYTChiTra', type: 'float', desc: 'Tỉ lệ chi phí do BHYT chi trả' },
        { name: 'NgayCapThuoc', type: 'smalldatetime', desc: 'Ngày cấp phát thuốc' },
        { name: 'TongTienTT', type: 'money', desc: 'Tổng tiền bệnh nhân thanh toán (sau BHYT)' },
        { name: 'TinhTrangDT', type: 'nvarchar(30)', desc: 'Tình trạng (Chưa thanh toán, Đã thanh toán)' },
      ],
    },
    {
      name: 'CHITIETDT',
      description: 'Chi tiết các thuốc được kê trong đơn thuốc',
      columns: [
        { name: 'MaDT', type: 'char(5)', pk: true, fk: 'DONTHUOC(MaDT)', desc: 'Mã đơn thuốc' },
        { name: 'MaThuoc', type: 'char(5)', pk: true, fk: 'THUOC(MaThuoc)', desc: 'Mã thuốc' },
        { name: 'SoLuong', type: 'int', desc: 'Số lượng thuốc cấp phát' },
        { name: 'ThanhTien', type: 'money', desc: 'Tổng số tiền thuốc' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE BENHNHAN (
      MaBN TEXT PRIMARY KEY,
      HoTenBN TEXT,
      NgaySinh TEXT,
      CCCD TEXT,
      SoBHYT TEXT,
      BHYTChiTra REAL,
      DiaChi TEXT
    );
    CREATE TABLE BACSI (
      MaBS TEXT PRIMARY KEY,
      HoTenBS TEXT,
      NgayBDLV TEXT,
      ChuyenKhoa TEXT
    );
    CREATE TABLE KHAMBENH (
      MaKB TEXT PRIMARY KEY,
      MaBN TEXT,
      MaBS TEXT,
      NgayKham TEXT,
      TrieuChung TEXT,
      KetLuan TEXT,
      TaiKham INTEGER,
      FOREIGN KEY (MaBN) REFERENCES BENHNHAN(MaBN),
      FOREIGN KEY (MaBS) REFERENCES BACSI(MaBS)
    );
    CREATE TABLE THUOC (
      MaThuoc TEXT PRIMARY KEY,
      TenThuoc TEXT,
      LoaiThuoc TEXT,
      DVT TEXT,
      DonGia NUMERIC
    );
    CREATE TABLE DONTHUOC (
      MaDT TEXT PRIMARY KEY,
      MaKB TEXT,
      TriGiaDT NUMERIC,
      BHYTChiTra REAL,
      NgayCapThuoc TEXT,
      TongTienTT NUMERIC,
      TinhTrangDT TEXT,
      FOREIGN KEY (MaKB) REFERENCES KHAMBENH(MaKB)
    );
    CREATE TABLE CHITIETDT (
      MaDT TEXT,
      MaThuoc TEXT,
      SoLuong INTEGER,
      ThanhTien NUMERIC,
      PRIMARY KEY (MaDT, MaThuoc),
      FOREIGN KEY (MaDT) REFERENCES DONTHUOC(MaDT),
      FOREIGN KEY (MaThuoc) REFERENCES THUOC(MaThuoc)
    );
  `,
  sampleSeedSql: `
    INSERT INTO BENHNHAN VALUES
      ('BN001', 'Lê Minh Khôi', '1990-04-12', '079090001111', 'DN479001', 0.5, 'Tp.HCM'),
      ('BN002', 'Nguyễn Thu Thảo', '1995-08-22', '079095002222', 'HC479002', 0.2, 'Tp.HCM'),
      ('BN003', 'Trần Quốc Bảo', '1988-11-05', '079088003333', NULL, 0, 'Bình Dương'),
      ('BN004', 'Phạm Gia Hân', '2001-02-18', '079201004444', NULL, 0, 'Đồng Nai'),
      ('BN005', 'Hoàng Văn Nam', '1982-09-30', '079082005555', 'GD479005', 0.4, 'Hà Nội');

    INSERT INTO BACSI VALUES
      ('BS001', 'BS. Nguyễn Văn Hùng', '2015-03-01', 'Tai mũi họng'),
      ('BS002', 'BS. Trần Thanh Mai', '2018-07-15', 'Nội khoa'),
      ('BS003', 'BS. Lê Quang Vinh', '2020-01-10', 'Da liễu');

    -- BN001 khám 3 lần (nhiều nhất); BN003, BN004, BN005 khám 1 lần (ít nhất)
    INSERT INTO KHAMBENH VALUES
      ('KB001', 'BN001', 'BS001', '2024-03-10', 'Đau họng, sổ mũi', 'Viêm họng cấp', 7),
      ('KB002', 'BN001', 'BS002', '2024-06-15', 'Đau dạ dày', 'Viêm loét dạ dày', 14),
      ('KB003', 'BN001', 'BS001', '2024-12-01', 'Viêm xoang tái phát', 'Viêm xoang', 10),
      ('KB004', 'BN002', 'BS001', '2024-05-20', 'Ngứa mũi, hắt hơi', 'Viêm mũi dị ứng', 7),
      ('KB005', 'BN002', 'BS002', '2024-12-01', 'Nhức đầu, sốt nhẹ', 'Cảm cúm', 5),
      ('KB006', 'BN003', 'BS001', '2024-08-12', 'Ho khan', 'Viêm thanh quản', 7),
      ('KB007', 'BN004', 'BS003', '2024-09-05', 'Nổi mẩn đỏ', 'Dị ứng da', 0),
      ('KB008', 'BN005', 'BS002', '2024-10-18', 'Mệt mỏi', 'Suy nhược', 30);

    INSERT INTO THUOC VALUES
      ('TH001', 'Loratadin 10mg', 'Thuốc dị ứng', 'viên', 3000),
      ('TH002', 'Cetirizin 10mg', 'Thuốc dị ứng', 'vỉ', 25000),
      ('TH003', 'Paracetamol 500mg', 'Thuốc giảm đau', 'vỉ', 15000),
      ('TH004', 'Ibuprofen 400mg', 'Thuốc giảm đau', 'hộp', 60000),
      ('TH005', 'Amoxicillin 500mg', 'Thuốc kháng sinh', 'hộp', 120000);

    INSERT INTO DONTHUOC VALUES
      ('DT001', 'KB001', 300000, 0.5, '2024-03-10', 150000, 'Đã thanh toán'),
      ('DT002', 'KB003', 330000, 0.5, '2024-12-01', 165000, 'Đã thanh toán'),
      ('DT003', 'KB004', 85000, 0.2, '2024-05-20', 68000, 'Đã thanh toán'),
      ('DT004', 'KB005', 90000, 0.2, '2024-12-01', 72000, 'Đã thanh toán'),
      ('DT005', 'KB006', 80000, 0, '2024-08-12', 80000, 'Đã thanh toán'),
      ('DT006', 'KB007', 150000, 0, '2024-09-05', 150000, 'Chưa thanh toán'),
      ('DT007', 'KB008', 400000, 0.4, '2024-10-18', 240000, 'Đã thanh toán');

    INSERT INTO CHITIETDT VALUES
      ('DT001', 'TH005', 2, 240000),
      ('DT001', 'TH004', 1, 60000),
      -- DT002 (01/12/2024, Đã thanh toán): có TH003 (Thuốc giảm đau) và TH005
      ('DT002', 'TH003', 6, 90000),
      ('DT002', 'TH005', 2, 240000),
      -- DT003 (năm 2024, Đã thanh toán): có TẤT CẢ thuốc thuộc loại 'Thuốc dị ứng' (TH001, TH002)
      ('DT003', 'TH001', 20, 60000),
      ('DT003', 'TH002', 1, 25000),
      -- DT004 (01/12/2024, Đã thanh toán): cũng có TH003 -> TH003 có trong tất cả đơn thuốc 01/12/2024 đã TT
      ('DT004', 'TH003', 2, 30000),
      ('DT004', 'TH004', 1, 60000),
      -- DT005 (BN003 không BHYT, khám 1 lần ít nhất, tổng tiền TT 2024 = 80,000 < 100,000)
      ('DT005', 'TH001', 10, 30000),
      ('DT005', 'TH002', 2, 50000),
      -- DT006 (Chưa thanh toán)
      ('DT006', 'TH001', 10, 30000),
      ('DT006', 'TH005', 1, 120000),
      -- DT007 (BN005 khám 1 lần nhưng tổng TT = 240,000 >= 100,000)
      ('DT007', 'TH005', 3, 360000),
      ('DT007', 'TH003', 2, 40000);
  `,
  hiddenSeedSql: `
    INSERT INTO BENHNHAN VALUES
      ('BN001', 'Lê Minh Khôi', '1990-04-12', '079090001111', 'DN479001', 0.5, 'Tp.HCM'),
      ('BN002', 'Nguyễn Thu Thảo', '1995-08-22', '079095002222', 'HC479002', 0.2, 'Tp.HCM'),
      ('BN003', 'Trần Quốc Bảo', '1988-11-05', '079088003333', NULL, 0, 'Bình Dương'),
      ('BN004', 'Phạm Gia Hân', '2001-02-18', '079201004444', NULL, 0, 'Đồng Nai'),
      ('BN005', 'Hoàng Văn Nam', '1982-09-30', '079082005555', 'GD479005', 0.4, 'Hà Nội'),
      ('BN006', 'Vũ Hải Yến', '1998-12-12', '079098006666', 'HC479006', 0.05, 'Tp.HCM');

    INSERT INTO BACSI VALUES
      ('BS001', 'BS. Nguyễn Văn Hùng', '2015-03-01', 'Tai mũi họng'),
      ('BS002', 'BS. Trần Thanh Mai', '2018-07-15', 'Nội khoa'),
      ('BS003', 'BS. Lê Quang Vinh', '2020-01-10', 'Da liễu'),
      ('BS004', 'BS. Đỗ Minh Tuấn', '2021-05-20', 'Ngoại khoa');

    -- BN001 và BN006 đồng hạng khám nhiều nhất (3 lần), nhưng BN006 chỉ thanh toán < 250k; BN006 BHYTChiTra = 0.05 (< 0.1) để bẫy câu 302-3.2
    INSERT INTO KHAMBENH VALUES
      ('KB001', 'BN001', 'BS001', '2024-03-10', 'Đau họng', 'Viêm họng', 7),
      ('KB002', 'BN001', 'BS002', '2024-06-15', 'Đau dạ dày', 'Viêm dạ dày', 14),
      ('KB003', 'BN001', 'BS001', '2024-12-01', 'Viêm xoang', 'Viêm xoang', 10),
      ('KB004', 'BN002', 'BS001', '2024-05-20', 'Hắt hơi', 'Viêm mũi dị ứng', 7),
      ('KB005', 'BN002', 'BS002', '2024-12-01', 'Sốt nhẹ', 'Cảm cúm', 5),
      ('KB006', 'BN003', 'BS001', '2024-08-12', 'Ho khan', 'Viêm thanh quản', 7),
      ('KB007', 'BN004', 'BS003', '2024-09-05', 'Nổi mẩn', 'Dị ứng da', 0),
      ('KB008', 'BN005', 'BS002', '2024-10-18', 'Mệt mỏi', 'Suy nhược', 30),
      ('KB009', 'BN006', 'BS001', '2024-02-10', 'Đau tai', 'Viêm tai', 5),
      ('KB010', 'BN006', 'BS002', '2024-04-10', 'Ho', 'Viêm phế quản', 7),
      ('KB011', 'BN006', 'BS003', '2024-07-10', 'Mẩn ngứa', 'Mề đay', 3);

    INSERT INTO THUOC VALUES
      ('TH001', 'Loratadin 10mg', 'Thuốc dị ứng', 'viên', 3000),
      ('TH002', 'Cetirizin 10mg', 'Thuốc dị ứng', 'vỉ', 25000),
      ('TH003', 'Paracetamol 500mg', 'Thuốc giảm đau', 'vỉ', 15000),
      ('TH004', 'Ibuprofen 400mg', 'Thuốc giảm đau', 'hộp', 60000),
      ('TH005', 'Amoxicillin 500mg', 'Thuốc kháng sinh', 'hộp', 120000);

    INSERT INTO DONTHUOC VALUES
      ('DT001', 'KB001', 300000, 0.5, '2024-03-10', 150000, 'Đã thanh toán'),
      ('DT002', 'KB003', 330000, 0.5, '2024-12-01', 165000, 'Đã thanh toán'),
      ('DT003', 'KB004', 85000, 0.2, '2024-05-20', 68000, 'Đã thanh toán'),
      ('DT004', 'KB005', 90000, 0.2, '2024-12-01', 72000, 'Đã thanh toán'),
      ('DT005', 'KB006', 80000, 0, '2024-08-12', 80000, 'Đã thanh toán'),
      ('DT006', 'KB007', 150000, 0, '2024-09-05', 150000, 'Chưa thanh toán'),
      ('DT007', 'KB008', 400000, 0.4, '2024-10-18', 240000, 'Đã thanh toán'),
      ('DT008', 'KB009', 60000, 0.05, '2024-12-01', 57000, 'Chưa thanh toán'),
      ('DT009', 'KB010', 60000, 0.05, '2024-04-10', 57000, 'Đã thanh toán');

    INSERT INTO CHITIETDT VALUES
      ('DT001', 'TH005', 2, 240000),
      ('DT001', 'TH004', 1, 60000),
      ('DT002', 'TH003', 6, 90000),
      ('DT002', 'TH005', 2, 240000),
      ('DT003', 'TH001', 20, 60000),
      ('DT003', 'TH002', 1, 25000),
      ('DT004', 'TH003', 2, 30000),
      ('DT004', 'TH004', 1, 60000),
      ('DT005', 'TH001', 10, 30000),
      ('DT005', 'TH002', 2, 50000),
      ('DT006', 'TH001', 10, 30000),
      ('DT006', 'TH002', 1, 25000),
      ('DT007', 'TH005', 3, 360000),
      ('DT008', 'TH004', 1, 60000),
      ('DT009', 'TH004', 1, 60000);
  `,
};
