/**
 * Nhóm A (24 câu Thực hành):
 * - Dạng 1 (CAT_DDL): 4 bài cài đặt lược đồ CSDL (QLCS, QLPT 101/102, QLPT 201/202, QLKB 301/302)
 * - Dạng 2 (CAT_CHECK): 12 câu ràng buộc miền giá trị CHECK (100% các đề Thực hành 2024-2025)
 * - Dạng 3 (CAT_TRIGGER): 8 câu Trigger ràng buộc toàn vẹn liên bảng & thuộc tính dẫn xuất (2023-2025)
 */

export const DDL_CHECK_TRIGGER_QUESTIONS = [
  // ==================== DẠNG 1: DDL (4 CÂU) ====================
  {
    id: 'DDL_QLCS_01',
    code: 'TH23-Đ2-C1',
    categoryId: 'CAT_DDL',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 1',
    difficulty: 'Cơ bản',
    points: 2.5,
    gradingType: 'DDL',
    title: 'Cài đặt lược đồ CSDL Quản lý Ca sĩ (4 bảng, PK & FK)',
    prompt:
      'Cài đặt lược đồ CSDL "QUẢN LÝ CA SĨ" gồm 4 quan hệ: CASI, TACGIA, BAIHAT, LICHDIEN theo đúng mô tả thuộc tính ở tab Lược đồ CSDL. Khai báo đầy đủ khóa chính (chú ý khóa chính tổ hợp của LICHDIEN) và các khóa ngoại.',
    starterSql: `-- Viết lệnh CREATE TABLE cho 4 bảng: CASI, TACGIA, BAIHAT, LICHDIEN\nCREATE TABLE CASI (\n    MaCS char(5) PRIMARY KEY,\n    HoTen varchar(30),\n    NgaySinh smalldatetime,\n    SoDT varchar(15)\n);\n\n-- Tiếp tục tạo các bảng còn lại...\n`,
    solutionSql: `CREATE TABLE CASI (
    MaCS char(5) PRIMARY KEY,
    HoTen varchar(30),
    NgaySinh smalldatetime,
    SoDT varchar(15)
);

CREATE TABLE TACGIA (
    MaTG char(5) PRIMARY KEY,
    HoTen varchar(20),
    NgSinh smalldatetime,
    SoDT int
);

CREATE TABLE BAIHAT (
    MaBH char(5) PRIMARY KEY,
    TenBH varchar(25),
    NgayST smalldatetime,
    MaTG char(5) FOREIGN KEY REFERENCES TACGIA(MaTG)
);

CREATE TABLE LICHDIEN (
    NgayDien smalldatetime,
    MaCS char(5) FOREIGN KEY REFERENCES CASI(MaCS),
    MaBH char(5) FOREIGN KEY REFERENCES BAIHAT(MaBH),
    DiaDiem varchar(50),
    TenSK varchar(20),
    PRIMARY KEY (NgayDien, MaCS, MaBH)
);`,
    hint: 'Tạo hai bảng danh mục độc lập (CASI, TACGIA) trước, sau đó tạo BAIHAT (tham chiếu TACGIA) và cuối cùng tạo LICHDIEN với PRIMARY KEY (NgayDien, MaCS, MaBH).',
    trapWarning: 'Bảng LICHDIEN có khóa chính gồm 3 thuộc tính (NgayDien, MaCS, MaBH). Nếu viết PRIMARY KEY ngay trên từng dòng cột sẽ báo lỗi nhiều khóa chính.',
    ddlSpec: {
      tables: [
        { name: 'CASI', columns: ['MaCS', 'HoTen', 'NgaySinh', 'SoDT'], pk: ['MaCS'], fks: [] },
        { name: 'TACGIA', columns: ['MaTG', 'HoTen', 'NgSinh', 'SoDT'], pk: ['MaTG'], fks: [] },
        {
          name: 'BAIHAT',
          columns: ['MaBH', 'TenBH', 'NgayST', 'MaTG'],
          pk: ['MaBH'],
          fks: [{ col: 'MaTG', refTable: 'TACGIA', refCol: 'MaTG' }],
        },
        {
          name: 'LICHDIEN',
          columns: ['NgayDien', 'MaCS', 'MaBH', 'DiaDiem', 'TenSK'],
          pk: ['NgayDien', 'MaCS', 'MaBH'],
          fks: [
            { col: 'MaCS', refTable: 'CASI', refCol: 'MaCS' },
            { col: 'MaBH', refTable: 'BAIHAT', refCol: 'MaBH' },
          ],
        },
      ],
    },
  },
  {
    id: 'DDL_QLPT_101',
    code: 'TH24-101-C1',
    categoryId: 'CAT_DDL',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 & 102 – Câu 1',
    difficulty: 'Cơ bản',
    points: 3.0,
    gradingType: 'DDL',
    title: 'Tạo CSDL Quản lý Phòng trọ QLPT – Bản Đề 101/102 (6 bảng)',
    prompt:
      'Tạo cơ sở dữ liệu tên "QLPT" bao gồm 6 quan hệ: PHONGTRO (MaPT, TenPT, DienTich, GiaPT, TinhTrangPT), CUDAN (MaCD, HoTen, CCCD, DiaChi, SoDT, NgayThue, TrangThaiCD), HOPDONG, DICHVU, PHIEUTINHTIEN và CHITIETTTDV. Khai báo đầy đủ khóa chính, khóa ngoại.',
    starterSql: `CREATE DATABASE QLPT;\nUSE QLPT;\n\nCREATE TABLE PHONGTRO (\n    MaPT char(5) PRIMARY KEY,\n    TenPT nvarchar(50),\n    DienTich float,\n    GiaPT money,\n    TinhTrangPT nvarchar(20)\n);\n\n-- Tiếp tục khai báo 5 bảng còn lại...\n`,
    solutionSql: `CREATE TABLE PHONGTRO (
    MaPT char(5) PRIMARY KEY,
    TenPT nvarchar(50),
    DienTich float,
    GiaPT money,
    TinhTrangPT nvarchar(20)
);

CREATE TABLE CUDAN (
    MaCD char(5) PRIMARY KEY,
    HoTen nvarchar(50),
    CCCD nvarchar(12),
    DiaChi nvarchar(100),
    SoDT varchar(15),
    NgayThue smalldatetime,
    TrangThaiCD nvarchar(15)
);

CREATE TABLE HOPDONG (
    MaHD char(5) PRIMARY KEY,
    MaCD char(5) REFERENCES CUDAN(MaCD),
    MaPT char(5) REFERENCES PHONGTRO(MaPT),
    NgayKy smalldatetime,
    NgayHetHan smalldatetime,
    TrangThaiHD nvarchar(20)
);

CREATE TABLE DICHVU (
    MaDV char(5) PRIMARY KEY,
    TenDV nvarchar(50),
    DonGia money
);

CREATE TABLE PHIEUTINHTIEN (
    MaPTT char(5) PRIMARY KEY,
    MaHD char(5) REFERENCES HOPDONG(MaHD),
    SoTienDichVu money,
    SoTienThuePT money,
    TongTienTT money,
    NgayTinhTien smalldatetime,
    TinhTrangTT nvarchar(20),
    PhuongThucTT nvarchar(20)
);

CREATE TABLE CHITIETTTDV (
    MaPTT char(5) REFERENCES PHIEUTINHTIEN(MaPTT),
    MADV char(5) REFERENCES DICHVU(MaDV),
    ChiSoDV float,
    ThanhTien money,
    PRIMARY KEY (MaPTT, MADV)
);`,
    hint: 'Thứ tự tạo bảng không lỗi khóa ngoại: PHONGTRO, CUDAN, DICHVU -> HOPDONG -> PHIEUTINHTIEN -> CHITIETTTDV.',
    trapWarning: 'CHITIETTTDV có khóa chính kết hợp (MaPTT, MADV), đồng thời mỗi cột là một khóa ngoại trỏ về PHIEUTINHTIEN và DICHVU.',
    ddlSpec: {
      tables: [
        { name: 'PHONGTRO', columns: ['MaPT', 'TenPT', 'DienTich', 'GiaPT', 'TinhTrangPT'], pk: ['MaPT'], fks: [] },
        { name: 'CUDAN', columns: ['MaCD', 'HoTen', 'CCCD', 'DiaChi', 'SoDT', 'NgayThue', 'TrangThaiCD'], pk: ['MaCD'], fks: [] },
        {
          name: 'HOPDONG',
          columns: ['MaHD', 'MaCD', 'MaPT', 'NgayKy', 'NgayHetHan', 'TrangThaiHD'],
          pk: ['MaHD'],
          fks: [
            { col: 'MaCD', refTable: 'CUDAN', refCol: 'MaCD' },
            { col: 'MaPT', refTable: 'PHONGTRO', refCol: 'MaPT' },
          ],
        },
        { name: 'DICHVU', columns: ['MaDV', 'TenDV', 'DonGia'], pk: ['MaDV'], fks: [] },
        {
          name: 'PHIEUTINHTIEN',
          columns: ['MaPTT', 'MaHD', 'SoTienDichVu', 'SoTienThuePT', 'TongTienTT', 'NgayTinhTien', 'TinhTrangTT', 'PhuongThucTT'],
          pk: ['MaPTT'],
          fks: [{ col: 'MaHD', refTable: 'HOPDONG', refCol: 'MaHD' }],
        },
        {
          name: 'CHITIETTTDV',
          columns: ['MaPTT', 'MADV', 'ChiSoDV', 'ThanhTien'],
          pk: ['MaPTT', 'MADV'],
          fks: [
            { col: 'MaPTT', refTable: 'PHIEUTINHTIEN', refCol: 'MaPTT' },
            { col: 'MADV', refTable: 'DICHVU', refCol: 'MaDV' },
          ],
        },
      ],
    },
  },
  {
    id: 'DDL_QLPT_201',
    code: 'TH24-201-C1',
    categoryId: 'CAT_DDL',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 1',
    difficulty: 'Cơ bản',
    points: 3.0,
    gradingType: 'DDL',
    title: 'Tạo CSDL Quản lý Phòng trọ QLPT – Bản Đề 201 (Có thêm LoaiPT)',
    prompt:
      'Tạo CSDL "QLPT" gồm 6 bảng theo Đề 201: PHONGTRO có thêm thuộc tính LoaiPT nvarchar(15), cùng các bảng CUDAN, HOPDONG, DICHVU, PHIEUTINHTIEN, CHITIETTTDV. Khai báo đầy đủ khóa chính, khóa ngoại.',
    starterSql: `-- Chú ý: Ở Đề 201, bảng PHONGTRO có thêm cột LoaiPT nvarchar(15)\nCREATE TABLE PHONGTRO (\n    MaPT char(5) PRIMARY KEY,\n    TenPT nvarchar(50),\n    DienTich float,\n    LoaiPT nvarchar(15),\n    GiaPT money,\n    TinhTrangPT nvarchar(20)\n);\n`,
    solutionSql: `CREATE TABLE PHONGTRO (
    MaPT char(5) PRIMARY KEY,
    TenPT nvarchar(50),
    DienTich float,
    LoaiPT nvarchar(15),
    GiaPT money,
    TinhTrangPT nvarchar(20)
);

CREATE TABLE CUDAN (
    MaCD char(5) PRIMARY KEY,
    HoTen nvarchar(50),
    CCCD nvarchar(12),
    DiaChi nvarchar(100),
    SoDT varchar(15),
    NgayThue smalldatetime,
    TrangThaiCD nvarchar(15)
);

CREATE TABLE HOPDONG (
    MaHD char(5) PRIMARY KEY,
    MaCD char(5) REFERENCES CUDAN(MaCD),
    MaPT char(5) REFERENCES PHONGTRO(MaPT),
    NgayKy smalldatetime,
    NgayHetHan smalldatetime,
    TrangThaiHD nvarchar(20)
);

CREATE TABLE DICHVU (
    MaDV char(5) PRIMARY KEY,
    TenDV nvarchar(50),
    DonGia money
);

CREATE TABLE PHIEUTINHTIEN (
    MaPTT char(5) PRIMARY KEY,
    MaHD char(5) REFERENCES HOPDONG(MaHD),
    SoTienDichVu money,
    SoTienThuePT money,
    TongTienTT money,
    NgayTinhTien smalldatetime,
    TinhTrangTT nvarchar(20),
    PhuongThucTT nvarchar(20)
);

CREATE TABLE CHITIETTTDV (
    MaPTT char(5) REFERENCES PHIEUTINHTIEN(MaPTT),
    MADV char(5) REFERENCES DICHVU(MaDV),
    ChiSoDV float,
    ThanhTien money,
    PRIMARY KEY (MaPTT, MADV)
);`,
    hint: 'Đọc kỹ bảng mô tả thuộc tính của từng mã đề: Đề 201 bổ sung LoaiPT vào bảng PHONGTRO để phục vụ câu CHECK 2.2 và truy vấn 3.2, 3.3.',
    trapWarning: 'Nhiều sinh viên học thuộc lòng code đề ca trước nên bỏ sót cột LoaiPT khiến các câu sau bị lỗi Invalid column name.',
    ddlSpec: {
      tables: [
        { name: 'PHONGTRO', columns: ['MaPT', 'TenPT', 'DienTich', 'LoaiPT', 'GiaPT', 'TinhTrangPT'], pk: ['MaPT'], fks: [] },
        { name: 'CUDAN', columns: ['MaCD', 'HoTen', 'CCCD', 'DiaChi', 'SoDT', 'NgayThue', 'TrangThaiCD'], pk: ['MaCD'], fks: [] },
        {
          name: 'HOPDONG',
          columns: ['MaHD', 'MaCD', 'MaPT', 'NgayKy', 'NgayHetHan', 'TrangThaiHD'],
          pk: ['MaHD'],
          fks: [
            { col: 'MaCD', refTable: 'CUDAN', refCol: 'MaCD' },
            { col: 'MaPT', refTable: 'PHONGTRO', refCol: 'MaPT' },
          ],
        },
        { name: 'DICHVU', columns: ['MaDV', 'TenDV', 'DonGia'], pk: ['MaDV'], fks: [] },
        {
          name: 'PHIEUTINHTIEN',
          columns: ['MaPTT', 'MaHD', 'SoTienDichVu', 'SoTienThuePT', 'TongTienTT', 'NgayTinhTien', 'TinhTrangTT', 'PhuongThucTT'],
          pk: ['MaPTT'],
          fks: [{ col: 'MaHD', refTable: 'HOPDONG', refCol: 'MaHD' }],
        },
        {
          name: 'CHITIETTTDV',
          columns: ['MaPTT', 'MADV', 'ChiSoDV', 'ThanhTien'],
          pk: ['MaPTT', 'MADV'],
          fks: [
            { col: 'MaPTT', refTable: 'PHIEUTINHTIEN', refCol: 'MaPTT' },
            { col: 'MADV', refTable: 'DICHVU', refCol: 'MaDV' },
          ],
        },
      ],
    },
  },
  {
    id: 'DDL_QLKB_301',
    code: 'TH24-301-C1',
    categoryId: 'CAT_DDL',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 & 302 – Câu 1',
    difficulty: 'Cơ bản',
    points: 3.0,
    gradingType: 'DDL',
    title: 'Tạo CSDL Quản lý Khám bệnh QLKB (6 bảng, PK & FK)',
    prompt:
      'Tạo cơ sở dữ liệu tên "QLKB" bao gồm 6 quan hệ: BENHNHAN, BACSI, KHAMBENH, THUOC, DONTHUOC, CHITIETDT như bảng thuộc tính ở tab Lược đồ CSDL. Khai báo đầy đủ khóa chính và khóa ngoại.',
    starterSql: `CREATE DATABASE QLKB;\nUSE QLKB;\n\nCREATE TABLE BENHNHAN (\n    MaBN char(5) PRIMARY KEY,\n    HoTenBN nvarchar(50),\n    NgaySinh smalldatetime,\n    CCCD nvarchar(12),\n    SoBHYT nvarchar(15),\n    BHYTChiTra float,\n    DiaChi nvarchar(100)\n);\n\n-- Tiếp tục khai báo 5 bảng còn lại...\n`,
    solutionSql: `CREATE TABLE BENHNHAN (
    MaBN char(5) PRIMARY KEY,
    HoTenBN nvarchar(50),
    NgaySinh smalldatetime,
    CCCD nvarchar(12),
    SoBHYT nvarchar(15),
    BHYTChiTra float,
    DiaChi nvarchar(100)
);

CREATE TABLE BACSI (
    MaBS char(5) PRIMARY KEY,
    HoTenBS nvarchar(50),
    NgayBDLV smalldatetime,
    ChuyenKhoa nvarchar(50)
);

CREATE TABLE KHAMBENH (
    MaKB char(5) PRIMARY KEY,
    MaBN char(5) REFERENCES BENHNHAN(MaBN),
    MaBS char(5) REFERENCES BACSI(MaBS),
    NgayKham smalldatetime,
    TrieuChung nvarchar(255),
    KetLuan nvarchar(255),
    TaiKham int
);

CREATE TABLE THUOC (
    MaThuoc char(5) PRIMARY KEY,
    TenThuoc nvarchar(50),
    LoaiThuoc nvarchar(50),
    DVT nvarchar(20),
    DonGia money
);

CREATE TABLE DONTHUOC (
    MaDT char(5) PRIMARY KEY,
    MaKB char(5) REFERENCES KHAMBENH(MaKB),
    TriGiaDT money,
    BHYTChiTra float,
    NgayCapThuoc smalldatetime,
    TongTienTT money,
    TinhTrangDT nvarchar(30)
);

CREATE TABLE CHITIETDT (
    MaDT char(5) REFERENCES DONTHUOC(MaDT),
    MaThuoc char(5) REFERENCES THUOC(MaThuoc),
    SoLuong int,
    ThanhTien money,
    PRIMARY KEY (MaDT, MaThuoc)
);`,
    hint: 'Trong đề gốc cột CCCD bị in nhầm thành "nvachar(12)", khi gõ SQL nhớ viết đúng chuẩn nvarchar(12).',
    trapWarning: 'DONTHUOC tham chiếu MaKB của KHAMBENH (không tham chiếu trực tiếp MaBN), và CHITIETDT có khóa chính gồm (MaDT, MaThuoc).',
    ddlSpec: {
      tables: [
        { name: 'BENHNHAN', columns: ['MaBN', 'HoTenBN', 'NgaySinh', 'CCCD', 'SoBHYT', 'BHYTChiTra', 'DiaChi'], pk: ['MaBN'], fks: [] },
        { name: 'BACSI', columns: ['MaBS', 'HoTenBS', 'NgayBDLV', 'ChuyenKhoa'], pk: ['MaBS'], fks: [] },
        {
          name: 'KHAMBENH',
          columns: ['MaKB', 'MaBN', 'MaBS', 'NgayKham', 'TrieuChung', 'KetLuan', 'TaiKham'],
          pk: ['MaKB'],
          fks: [
            { col: 'MaBN', refTable: 'BENHNHAN', refCol: 'MaBN' },
            { col: 'MaBS', refTable: 'BACSI', refCol: 'MaBS' },
          ],
        },
        { name: 'THUOC', columns: ['MaThuoc', 'TenThuoc', 'LoaiThuoc', 'DVT', 'DonGia'], pk: ['MaThuoc'], fks: [] },
        {
          name: 'DONTHUOC',
          columns: ['MaDT', 'MaKB', 'TriGiaDT', 'BHYTChiTra', 'NgayCapThuoc', 'TongTienTT', 'TinhTrangDT'],
          pk: ['MaDT'],
          fks: [{ col: 'MaKB', refTable: 'KHAMBENH', refCol: 'MaKB' }],
        },
        {
          name: 'CHITIETDT',
          columns: ['MaDT', 'MaThuoc', 'SoLuong', 'ThanhTien'],
          pk: ['MaDT', 'MaThuoc'],
          fks: [
            { col: 'MaDT', refTable: 'DONTHUOC', refCol: 'MaDT' },
            { col: 'MaThuoc', refTable: 'THUOC', refCol: 'MaThuoc' },
          ],
        },
      ],
    },
  },

  // ==================== DẠNG 2: CHECK CONSTRAINT (12 CÂU) ====================
  {
    id: 'CHK_101_21',
    code: 'TH24-101-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'PHONGTRO',
    title: 'Ràng buộc diện tích phòng trọ từ 10 đến 50 m²',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Diện tích của một căn phòng trọ (DienTich trong bảng PHONGTRO) có giá trị từ 10 đến 50 m².',
    starterSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_DienTich CHECK (...);`,
    solutionSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_DienTich CHECK (DienTich >= 10 AND DienTich <= 50);`,
    hint: 'Sử dụng ALTER TABLE PHONGTRO ADD CONSTRAINT ... CHECK (DienTich BETWEEN 10 AND 50).',
    trapWarning: '"Từ 10 đến 50" bao gồm cả hai đầu mút 10 và 50 (>= 10 AND <= 50 hoặc BETWEEN 10 AND 50). Không dùng dấu > và <.',
    checkTests: [
      { name: 'Chấp nhận biên dưới DienTich = 10', sql: "INSERT INTO PHONGTRO VALUES ('PT901', N'Test 10m2', 10, N'Kiot', 2000000, N'Trống');", shouldPass: true },
      { name: 'Chấp nhận biên trên DienTich = 50', sql: "INSERT INTO PHONGTRO VALUES ('PT902', N'Test 50m2', 50, N'Kiot', 5000000, N'Trống');", shouldPass: true },
      { name: 'Chặn DienTich = 9.5 (< 10)', sql: "INSERT INTO PHONGTRO VALUES ('PT903', N'Test nhỏ', 9.5, N'Kiot', 2000000, N'Trống');", shouldPass: false },
      { name: 'Chặn DienTich = 50.1 (> 50)', sql: "INSERT INTO PHONGTRO VALUES ('PT904', N'Test lớn', 50.1, N'Kiot', 5000000, N'Trống');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_101_22',
    code: 'TH24-101-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'PHIEUTINHTIEN',
    title: 'Ràng buộc tình trạng thanh toán của phiếu tính tiền',
    prompt: "Hiện thực ràng buộc toàn vẹn: Tình trạng thanh toán (TinhTrangTT) của phiếu tính tiền (PHIEUTINHTIEN) chỉ nhận một trong hai giá trị 'Chưa thanh toán' hoặc 'Đã thanh toán'.",
    starterSql: `ALTER TABLE PHIEUTINHTIEN\nADD CONSTRAINT CK_PTT_TinhTrang CHECK (...);`,
    solutionSql: `ALTER TABLE PHIEUTINHTIEN\nADD CONSTRAINT CK_PTT_TinhTrang CHECK (TinhTrangTT IN (N'Chưa thanh toán', N'Đã thanh toán'));`,
    hint: 'Dùng toán tử IN (N\'Chưa thanh toán\', N\'Đã thanh toán\') hoặc OR.',
    trapWarning: 'Viết chính xác từng dấu tiếng Việt của chuỗi "Chưa thanh toán" và "Đã thanh toán", kèm tiền tố N trước chuỗi trong SQL Server.',
    checkTests: [
      { name: "Chấp nhận 'Chưa thanh toán'", sql: "INSERT INTO PHIEUTINHTIEN VALUES ('PT901', 'HD001', 0, 3000000, 3000000, '2024-12-01', N'Chưa thanh toán', N'Tiền mặt');", shouldPass: true },
      { name: "Chấp nhận 'Đã thanh toán'", sql: "INSERT INTO PHIEUTINHTIEN VALUES ('PT902', 'HD001', 0, 3000000, 3000000, '2024-12-01', N'Đã thanh toán', N'Chuyển khoản');", shouldPass: true },
      { name: "Chặn giá trị sai 'Đang nợ'", sql: "INSERT INTO PHIEUTINHTIEN VALUES ('PT903', 'HD001', 0, 3000000, 3000000, '2024-12-01', N'Đang nợ', N'Tiền mặt');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_102_21',
    code: 'TH24-102-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'PHONGTRO',
    title: 'Ràng buộc giá thuê phòng trọ từ 500,000 đến 20,000,000 VNĐ',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Giá thuê phòng trọ (GiaPT trong bảng PHONGTRO) có giá trị trong khoảng từ 500,000 VNĐ đến 20,000,000 VNĐ.',
    starterSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_GiaPT CHECK (...);`,
    solutionSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_GiaPT CHECK (GiaPT BETWEEN 500000 AND 20000000);`,
    hint: 'Trong SQL không viết dấu phẩy phân cách hàng nghìn trong số (viết 500000 và 20000000).',
    trapWarning: 'Đếm kỹ số lượng chữ số 0 (500000 = 5 số 0; 20000000 = 7 số 0) và tuyệt đối không gõ 500,000 trong biểu thức SQL.',
    checkTests: [
      { name: 'Chấp nhận biên dưới 500,000', sql: "INSERT INTO PHONGTRO VALUES ('PT901', N'Phòng 1', 20, N'Kiot', 500000, N'Trống');", shouldPass: true },
      { name: 'Chấp nhận biên trên 20,000,000', sql: "INSERT INTO PHONGTRO VALUES ('PT902', N'Phòng 2', 40, N'Kiot', 20000000, N'Trống');", shouldPass: true },
      { name: 'Chặn giá thuê 499,999 (< 500,000)', sql: "INSERT INTO PHONGTRO VALUES ('PT903', N'Phòng 3', 20, N'Kiot', 499999, N'Trống');", shouldPass: false },
      { name: 'Chặn giá thuê 20,500,000 (> 20,000,000)', sql: "INSERT INTO PHONGTRO VALUES ('PT904', N'Phòng 4', 40, N'Kiot', 20500000, N'Trống');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_102_22',
    code: 'TH24-102-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'CUDAN',
    title: 'Ràng buộc trạng thái cư dân (Đang ở / Đã rời đi)',
    prompt: "Hiện thực ràng buộc toàn vẹn: Trạng thái cư dân (TrangThaiCD trong bảng CUDAN) chỉ nhận một trong hai giá trị 'Đang ở' hoặc 'Đã rời đi'.",
    starterSql: `ALTER TABLE CUDAN\nADD CONSTRAINT CK_CUDAN_TrangThai CHECK (...);`,
    solutionSql: `ALTER TABLE CUDAN\nADD CONSTRAINT CK_CUDAN_TrangThai CHECK (TrangThaiCD IN (N'Đang ở', N'Đã rời đi'));`,
    hint: "Kiểm tra cột TrangThaiCD thuộc tập (N'Đang ở', N'Đã rời đi').",
    trapWarning: 'Chú ý viết hoa chữ cái đầu "Đang ở" và "Đã rời đi" đúng y hệt đề bài.',
    checkTests: [
      { name: "Chấp nhận 'Đang ở'", sql: "INSERT INTO CUDAN VALUES ('CD901', N'Test A', '0790001', N'HCM', '0901', '2024-01-01', N'Đang ở');", shouldPass: true },
      { name: "Chấp nhận 'Đã rời đi'", sql: "INSERT INTO CUDAN VALUES ('CD902', N'Test B', '0790002', N'HCM', '0902', '2024-01-01', N'Đã rời đi');", shouldPass: true },
      { name: "Chặn 'Tạm vắng'", sql: "INSERT INTO CUDAN VALUES ('CD903', N'Test C', '0790003', N'HCM', '0903', '2024-01-01', N'Tạm vắng');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_201_21',
    code: 'TH24-201-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'DICHVU',
    title: 'Ràng buộc đơn giá dịch vụ từ 2,000 đến 500,000 VNĐ',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Đơn giá của các dịch vụ (DonGia trong bảng DICHVU) có giá trị từ 2,000 VNĐ đến 500,000 VNĐ.',
    starterSql: `ALTER TABLE DICHVU\nADD CONSTRAINT CK_DICHVU_DonGia CHECK (...);`,
    solutionSql: `ALTER TABLE DICHVU\nADD CONSTRAINT CK_DICHVU_DonGia CHECK (DonGia BETWEEN 2000 AND 500000);`,
    hint: 'Áp dụng CHECK (DonGia >= 2000 AND DonGia <= 500000) trên bảng DICHVU.',
    trapWarning: 'Không nhầm lẫn giữa cột DonGia của bảng DICHVU với cột GiaPT của bảng PHONGTRO.',
    checkTests: [
      { name: 'Chấp nhận DonGia = 2,000', sql: "INSERT INTO DICHVU VALUES ('DV901', N'Gửi xe ngày', 2000);", shouldPass: true },
      { name: 'Chấp nhận DonGia = 500,000', sql: "INSERT INTO DICHVU VALUES ('DV902', N'Vệ sinh VIP', 500000);", shouldPass: true },
      { name: 'Chặn DonGia = 1,500', sql: "INSERT INTO DICHVU VALUES ('DV903', N'Rẻ quá', 1500);", shouldPass: false },
      { name: 'Chặn DonGia = 550,000', sql: "INSERT INTO DICHVU VALUES ('DV904', N'Đắt quá', 550000);", shouldPass: false },
    ],
  },
  {
    id: 'CHK_201_22',
    code: 'TH24-201-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'PHONGTRO',
    title: 'Ràng buộc loại phòng trọ (Kiot / Có gác xép / Không gác xép)',
    prompt: "Hiện thực ràng buộc toàn vẹn: Loại phòng trọ (LoaiPT trong bảng PHONGTRO) chỉ nhận một trong các giá trị 'Kiot', 'Có gác xép', 'Không gác xép'.",
    starterSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_LoaiPT CHECK (...);`,
    solutionSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_LoaiPT CHECK (LoaiPT IN (N'Kiot', N'Có gác xép', N'Không gác xép'));`,
    hint: "Dùng LoaiPT IN (N'Kiot', N'Có gác xép', N'Không gác xép').",
    trapWarning: 'Trong bảng mô tả trang 1 viết thường "có gác xép", nhưng yêu cầu câu 2.2 viết hoa chữ đầu "Có gác xép", "Không gác xép" — luôn bám sát chuỗi trong dấu nháy đơn của câu hỏi 2.2.',
    checkTests: [
      { name: "Chấp nhận 'Kiot'", sql: "INSERT INTO PHONGTRO VALUES ('PT901', N'P1', 25, N'Kiot', 3000000, N'Trống');", shouldPass: true },
      { name: "Chấp nhận 'Có gác xép'", sql: "INSERT INTO PHONGTRO VALUES ('PT902', N'P2', 25, N'Có gác xép', 3000000, N'Trống');", shouldPass: true },
      { name: "Chấp nhận 'Không gác xép'", sql: "INSERT INTO PHONGTRO VALUES ('PT903', N'P3', 25, N'Không gác xép', 3000000, N'Trống');", shouldPass: true },
      { name: "Chặn 'Penthouse'", sql: "INSERT INTO PHONGTRO VALUES ('PT904', N'P4', 25, N'Penthouse', 3000000, N'Trống');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_202_21',
    code: 'TH24-202-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'HOPDONG',
    title: 'Ràng buộc ngày ký không lớn hơn ngày hết hạn hợp đồng',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Ngày ký hợp đồng (NgayKy) không được lớn hơn ngày hết hạn hợp đồng (NgayHetHan) trên bảng HOPDONG.',
    starterSql: `ALTER TABLE HOPDONG\nADD CONSTRAINT CK_HOPDONG_Ngay CHECK (...);`,
    solutionSql: `ALTER TABLE HOPDONG\nADD CONSTRAINT CK_HOPDONG_Ngay CHECK (NgayKy <= NgayHetHan);`,
    hint: '"Không được lớn hơn" tương đương với nhỏ hơn hoặc bằng (NgayKy <= NgayHetHan).',
    trapWarning: 'Chú ý mệnh đề phủ định: "không được lớn hơn" là <= (cho phép NgayKy = NgayHetHan), nhiều bạn viết nhầm thành < làm sai trường hợp biên bằng nhau.',
    checkTests: [
      { name: 'Chấp nhận NgayKy < NgayHetHan', sql: "INSERT INTO HOPDONG VALUES ('HD901', 'CD001', 'PT001', '2024-01-01', '2024-06-01', N'Đang thuê');", shouldPass: true },
      { name: 'Chấp nhận biên NgayKy = NgayHetHan', sql: "INSERT INTO HOPDONG VALUES ('HD902', 'CD001', 'PT001', '2024-06-01', '2024-06-01', N'Đang thuê');", shouldPass: true },
      { name: 'Chặn NgayKy > NgayHetHan', sql: "INSERT INTO HOPDONG VALUES ('HD903', 'CD001', 'PT001', '2024-07-01', '2024-06-01', N'Đang thuê');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_202_22',
    code: 'TH24-202-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'PHONGTRO',
    title: 'Ràng buộc tình trạng phòng trọ (Trống / Đã cho thuê)',
    prompt: "Hiện thực ràng buộc toàn vẹn: Tình trạng phòng trọ (TinhTrangPT trong bảng PHONGTRO) chỉ nhận một trong hai giá trị 'Trống' hoặc 'Đã cho thuê'.",
    starterSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_TinhTrang CHECK (...);`,
    solutionSql: `ALTER TABLE PHONGTRO\nADD CONSTRAINT CK_PHONGTRO_TinhTrang CHECK (TinhTrangPT IN (N'Trống', N'Đã cho thuê'));`,
    hint: "Dùng CHECK (TinhTrangPT IN (N'Trống', N'Đã cho thuê')).",
    trapWarning: 'Kiểm tra đúng tên cột TinhTrangPT (không phải TrangThaiPT).',
    checkTests: [
      { name: "Chấp nhận 'Trống'", sql: "INSERT INTO PHONGTRO VALUES ('PT901', N'P1', 20, N'Kiot', 3000000, N'Trống');", shouldPass: true },
      { name: "Chấp nhận 'Đã cho thuê'", sql: "INSERT INTO PHONGTRO VALUES ('PT902', N'P2', 20, N'Kiot', 3000000, N'Đã cho thuê');", shouldPass: true },
      { name: "Chặn 'Đang sửa chữa'", sql: "INSERT INTO PHONGTRO VALUES ('PT903', N'P3', 20, N'Kiot', 3000000, N'Đang sửa chữa');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_301_21',
    code: 'TH24-301-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'BENHNHAN',
    title: 'Ràng buộc tỷ lệ BHYT chi trả của bệnh nhân từ 0 đến 0.7',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Tỷ lệ chi phí do bảo hiểm y tế chi trả (BHYTChiTra) của mỗi bệnh nhân (BENHNHAN) có giá trị từ 0 đến 0.7.',
    starterSql: `ALTER TABLE BENHNHAN\nADD CONSTRAINT CK_BENHNHAN_BHYT CHECK (...);`,
    solutionSql: `ALTER TABLE BENHNHAN\nADD CONSTRAINT CK_BENHNHAN_BHYT CHECK (BHYTChiTra >= 0 AND BHYTChiTra <= 0.7);`,
    hint: 'BHYTChiTra BETWEEN 0 AND 0.7 trên bảng BENHNHAN.',
    trapWarning: 'Cột BHYTChiTra xuất hiện ở cả bảng BENHNHAN và DONTHUOC; đề ghi rõ "của mỗi bệnh nhân" nên phải đặt trên bảng BENHNHAN.',
    checkTests: [
      { name: 'Chấp nhận BHYTChiTra = 0', sql: "INSERT INTO BENHNHAN VALUES ('BN901', N'Test 0', '1999-01-01', '079001', NULL, 0, N'HCM');", shouldPass: true },
      { name: 'Chấp nhận BHYTChiTra = 0.7', sql: "INSERT INTO BENHNHAN VALUES ('BN902', N'Test 0.7', '1999-01-01', '079002', 'BH01', 0.7, N'HCM');", shouldPass: true },
      { name: 'Chặn BHYTChiTra = -0.1', sql: "INSERT INTO BENHNHAN VALUES ('BN903', N'Test âm', '1999-01-01', '079003', NULL, -0.1, N'HCM');", shouldPass: false },
      { name: 'Chặn BHYTChiTra = 0.8 (> 0.7)', sql: "INSERT INTO BENHNHAN VALUES ('BN904', N'Test vượt', '1999-01-01', '079004', 'BH02', 0.8, N'HCM');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_301_22',
    code: 'TH24-301-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'DONTHUOC',
    title: 'Ràng buộc tình trạng thanh toán của đơn thuốc',
    prompt: "Hiện thực ràng buộc toàn vẹn: Tình trạng thanh toán của đơn thuốc (TinhTrangDT trong bảng DONTHUOC) chỉ nhận một trong hai giá trị 'Chưa thanh toán' hoặc 'Đã thanh toán'.",
    starterSql: `ALTER TABLE DONTHUOC\nADD CONSTRAINT CK_DONTHUOC_TinhTrang CHECK (...);`,
    solutionSql: `ALTER TABLE DONTHUOC\nADD CONSTRAINT CK_DONTHUOC_TinhTrang CHECK (TinhTrangDT IN (N'Chưa thanh toán', N'Đã thanh toán'));`,
    hint: "Kiểm tra cột TinhTrangDT trên bảng DONTHUOC.",
    trapWarning: 'Tên cột trong bảng DONTHUOC là TinhTrangDT (không phải TinhTrangTT).',
    checkTests: [
      { name: "Chấp nhận 'Chưa thanh toán'", sql: "INSERT INTO DONTHUOC VALUES ('DT901', 'KB001', 100000, 0.5, '2024-12-01', 50000, N'Chưa thanh toán');", shouldPass: true },
      { name: "Chấp nhận 'Đã thanh toán'", sql: "INSERT INTO DONTHUOC VALUES ('DT902', 'KB001', 100000, 0.5, '2024-12-01', 50000, N'Đã thanh toán');", shouldPass: true },
      { name: "Chặn 'Đã hủy'", sql: "INSERT INTO DONTHUOC VALUES ('DT903', 'KB001', 100000, 0.5, '2024-12-01', 50000, N'Đã hủy');", shouldPass: false },
    ],
  },
  {
    id: 'CHK_302_21',
    code: 'TH24-302-C2.1',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 2.1',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'KHAMBENH',
    title: 'Ràng buộc thời gian tái khám từ 0 đến 365 ngày',
    prompt: 'Hiện thực ràng buộc toàn vẹn: Thời gian tái khám (TaiKham) của khám bệnh (KHAMBENH) có giá trị từ 0 đến 365 ngày.',
    starterSql: `ALTER TABLE KHAMBENH\nADD CONSTRAINT CK_KHAMBENH_TaiKham CHECK (...);`,
    solutionSql: `ALTER TABLE KHAMBENH\nADD CONSTRAINT CK_KHAMBENH_TaiKham CHECK (TaiKham BETWEEN 0 AND 365);`,
    hint: 'Dùng CHECK (TaiKham >= 0 AND TaiKham <= 365).',
    trapWarning: 'Bao gồm cả giá trị 0 (không hẹn tái khám) và 365.',
    checkTests: [
      { name: 'Chấp nhận TaiKham = 0', sql: "INSERT INTO KHAMBENH VALUES ('KB901', 'BN001', 'BS001', '2024-12-01', N'Ho', N'Khỏi', 0);", shouldPass: true },
      { name: 'Chấp nhận TaiKham = 365', sql: "INSERT INTO KHAMBENH VALUES ('KB902', 'BN001', 'BS001', '2024-12-01', N'Khám định kỳ', N'Ổn định', 365);", shouldPass: true },
      { name: 'Chặn TaiKham = -1', sql: "INSERT INTO KHAMBENH VALUES ('KB903', 'BN001', 'BS001', '2024-12-01', N'Ho', N'Viêm', -1);", shouldPass: false },
      { name: 'Chặn TaiKham = 366', sql: "INSERT INTO KHAMBENH VALUES ('KB904', 'BN001', 'BS001', '2024-12-01', N'Ho', N'Viêm', 366);", shouldPass: false },
    ],
  },
  {
    id: 'CHK_302_22',
    code: 'TH24-302-C2.2',
    categoryId: 'CAT_CHECK',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 2.2',
    difficulty: 'Cơ bản',
    points: 0.5,
    gradingType: 'CHECK',
    targetTable: 'THUOC',
    title: 'Ràng buộc đơn vị tính của thuốc (viên, hộp, lọ, vỉ)',
    prompt: "Hiện thực ràng buộc toàn vẹn: Đơn vị tính (DVT) của thuốc (THUOC) chỉ nhận một trong các giá trị 'viên', 'hộp', 'lọ', 'vỉ'.",
    starterSql: `ALTER TABLE THUOC\nADD CONSTRAINT CK_THUOC_DVT CHECK (...);`,
    solutionSql: `ALTER TABLE THUOC\nADD CONSTRAINT CK_THUOC_DVT CHECK (DVT IN (N'viên', N'hộp', N'lọ', N'vỉ'));`,
    hint: "Dùng DVT IN (N'viên', N'hộp', N'lọ', N'vỉ').",
    trapWarning: 'Ở bảng mô tả trang 1 chỉ liệt kê ví dụ "(viên, hộp, lọ)", còn câu 2.2 yêu cầu đủ 4 giá trị có cả "vỉ" và viết chữ thường toàn bộ.',
    checkTests: [
      { name: "Chấp nhận 'viên' và 'vỉ'", sql: "INSERT INTO THUOC VALUES ('TH901', N'Thuốc A', N'Nhóm A', N'vỉ', 10000);", shouldPass: true },
      { name: "Chấp nhận 'lọ'", sql: "INSERT INTO THUOC VALUES ('TH902', N'Thuốc B', N'Nhóm A', N'lọ', 25000);", shouldPass: true },
      { name: "Chặn 'chai' (ngoài danh mục)", sql: "INSERT INTO THUOC VALUES ('TH903', N'Siro', N'Nhóm B', N'chai', 30000);", shouldPass: false },
    ],
  },

  // ==================== DẠNG 3: TRIGGER (8 CÂU) ====================
  {
    id: 'TRG_QLCS_2A',
    code: 'TH23-Đ2-C2a',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 2a',
    difficulty: 'Nâng cao',
    points: 0.5,
    gradingType: 'TRIGGER',
    title: 'Trigger: Trong cùng một ngày diễn, mỗi ca sĩ hát ít nhất 2 bài',
    prompt:
      'Hiện thực ràng buộc toàn vẹn bằng Trigger trên bảng LICHDIEN: Trong cùng một ngày diễn, mỗi ca sĩ đã tham gia biểu diễn trong ngày đó phải hát ít nhất 2 bài trở lên (kiểm tra khi xóa hoặc cập nhật làm số bài hát trong ngày của ca sĩ còn < 2 nhưng > 0, hoặc khi thêm mới 1 dòng đơn lẻ).',
    starterSql: `CREATE TRIGGER TRG_LICHDIEN_ToiThieu2Bai\nON LICHDIEN\nFOR INSERT, UPDATE, DELETE\nAS\nBEGIN\n    -- Kiểm tra nếu tồn tại (MaCS, NgayDien) trong LICHDIEN có COUNT(*) < 2 thì ROLLBACK\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_LICHDIEN_ToiThieu2Bai
ON LICHDIEN
FOR INSERT, UPDATE, DELETE
AS
BEGIN
    IF EXISTS (
        SELECT MaCS, NgayDien
        FROM LICHDIEN
        GROUP BY MaCS, NgayDien
        HAVING COUNT(MaBH) < 2
    )
    BEGIN
        RAISERROR(N'Trong cùng một ngày diễn, mỗi ca sĩ phải hát ít nhất 2 bài!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;`,
    hint: 'Kiểm tra sau thao tác trên LICHDIEN: nếu có cặp (MaCS, NgayDien) nào còn tồn tại trong LICHDIEN mà HAVING COUNT(MaBH) < 2 thì ROLLBACK TRANSACTION.',
    trapWarning: 'Nếu chỉ thêm 1 dòng đơn lẻ bằng INSERT VALUES 1 dòng thì COUNT sẽ = 1 (bị chặn); khi thêm mới cho ca sĩ trong ngày mới cần INSERT 2 bài trong cùng 1 lệnh INSERT.',
    triggerTests: [
      {
        name: 'Cho phép thêm cùng lúc 2 bài hát cho ca sĩ trong một ngày diễn mới',
        actions: [
          "INSERT INTO LICHDIEN VALUES ('2024-05-01', 'CS05', 'BH01', N'TP.HCM', N'Sân khấu Lan Anh'), ('2024-05-01', 'CS05', 'BH02', N'TP.HCM', N'Sân khấu Lan Anh');",
        ],
        expectReject: false,
      },
      {
        name: 'Chặn khi thêm chỉ 1 bài duy nhất cho ca sĩ trong ngày diễn mới',
        actions: ["INSERT INTO LICHDIEN VALUES ('2024-05-02', 'CS05', 'BH01', N'TP.HCM', N'Sân khấu Lan Anh');"],
        expectReject: true,
      },
      {
        name: 'Chặn khi xóa bớt làm ca sĩ CS01 ngày 26/09/2021 chỉ còn 1 bài',
        actions: ["DELETE FROM LICHDIEN WHERE NgayDien = '2021-09-26' AND MaCS = 'CS01' AND MaBH = 'BH05';"],
        expectReject: true,
      },
    ],
  },
  {
    id: 'TRG_QLCS_2B',
    code: 'TH23-Đ2-C2b',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 2b',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: Ngày diễn của ca sĩ phải lớn hơn ngày sinh của ca sĩ đó',
    prompt:
      'Hiện thực ràng buộc toàn vẹn bằng Trigger trên bảng LICHDIEN (cho thao tác INSERT, UPDATE): Ngày diễn (NgayDien) của một ca sĩ phải lớn hơn ngày sinh (NgaySinh) của ca sĩ đó.',
    starterSql: `CREATE TRIGGER TRG_LICHDIEN_NgayDien\nON LICHDIEN\nFOR INSERT, UPDATE\nAS\nBEGIN\n    -- Kết bảng inserted với CASI để kiểm tra NgayDien <= NgaySinh\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_LICHDIEN_NgayDien
ON LICHDIEN
FOR INSERT, UPDATE
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN CASI cs ON i.MaCS = cs.MaCS
        WHERE i.NgayDien <= cs.NgaySinh
    )
    BEGIN
        RAISERROR(N'Ngày diễn phải lớn hơn ngày sinh của ca sĩ!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;`,
    hint: 'Kết bảng ảo inserted với bảng CASI qua MaCS. Điều kiện vi phạm là i.NgayDien <= cs.NgaySinh.',
    trapWarning: '"Phải lớn hơn" nghĩa là NgayDien > NgaySinh, do đó điều kiện vi phạm trong IF EXISTS là NgayDien <= NgaySinh (kể cả bằng nhau cũng vi phạm).',
    triggerTests: [
      {
        name: 'Cho phép thêm lịch diễn có NgayDien > NgaySinh (CS02 sinh 1970-03-15)',
        actions: ["INSERT INTO LICHDIEN VALUES ('2023-10-10', 'CS02', 'BH01', N'Hà Nội', N'Nhà hát Lớn');"],
        expectReject: false,
      },
      {
        name: 'Chặn lịch diễn có NgayDien < NgaySinh (1969 < 1970-03-15)',
        actions: ["INSERT INTO LICHDIEN VALUES ('1969-01-01', 'CS02', 'BH01', N'Hà Nội', N'Nhà hát Lớn');"],
        expectReject: true,
      },
      {
        name: 'Chặn trường hợp biên NgayDien = NgaySinh (1970-03-15)',
        actions: ["INSERT INTO LICHDIEN VALUES ('1970-03-15', 'CS02', 'BH01', N'Hà Nội', N'Nhà hát Lớn');"],
        expectReject: true,
      },
    ],
  },
  {
    id: 'TRG_101_23',
    code: 'TH24-101-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 2.3',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: ThanhTien = ChiSoDV * DonGia khi THÊM MỚI chi tiết dịch vụ',
    prompt:
      'Số tiền của mỗi dịch vụ đã sử dụng (ThanhTien) trong chi tiết tính tiền (CHITIETTTDV) được tính bằng chỉ số đã sử dụng (ChiSoDV) nhân với đơn giá (DonGia) của dịch vụ đó. Hãy viết Trigger để tạo ràng buộc trên cho thao tác THÊM MỚI một chi tiết sử dụng dịch vụ.',
    starterSql: `CREATE TRIGGER TRG_CHITIETTTDV_Insert\nON CHITIETTTDV\nFOR INSERT\nAS\nBEGIN\n    -- Kiểm tra vi phạm (hoặc tự động cập nhật ThanhTien = ChiSoDV * DonGia)\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CHITIETTTDV_Insert
ON CHITIETTTDV
FOR INSERT
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN DICHVU dv ON i.MADV = dv.MaDV
        WHERE i.ThanhTien <> i.ChiSoDV * dv.DonGia
    )
    BEGIN
        RAISERROR(N'Thành tiền phải bằng Chỉ số dịch vụ nhân Đơn giá!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;`,
    hint: 'Hệ thống chấm chấp nhận cả 2 cách làm chuẩn ở UIT: Cách 1 (Kiểm tra i.ThanhTien <> i.ChiSoDV * dv.DonGia thì ROLLBACK) hoặc Cách 2 (Tự động UPDATE lại cột ThanhTien = ChiSoDV * DonGia).',
    trapWarning: 'Luôn JOIN bảng inserted với DICHVU trên MADV = MaDV, không dùng biến đơn lẻ để tránh lỗi khi thêm nhiều dòng cùng lúc.',
    triggerTests: [
      {
        name: 'Cho phép thêm chi tiết đúng ThanhTien (DV002 giá 20,000 x chỉ số 3 = 60,000)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT108', 'DV002', 3, 60000);"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN ThanhTien = 60000 THEN 1 ELSE 0 END FROM CHITIETTTDV WHERE MaPTT = 'PT108' AND MADV = 'DV002';",
      },
      {
        name: 'Xử lý khi thêm chi tiết sai ThanhTien (DV002 giá 20,000 x 3 nhưng nhập 99,999)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT108', 'DV002', 3, 99999);"],
        expectReject: true,
        acceptAutoComputeSql: "SELECT CASE WHEN ThanhTien = 60000 THEN 1 ELSE 0 END FROM CHITIETTTDV WHERE MaPTT = 'PT108' AND MADV = 'DV002';",
      },
    ],
  },
  {
    id: 'TRG_102_23',
    code: 'TH24-102-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 2.3',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: ThanhTien = ChiSoDV * DonGia khi SỬA chi tiết dịch vụ',
    prompt:
      'Số tiền của mỗi dịch vụ đã sử dụng (ThanhTien) trong chi tiết tính tiền (CHITIETTTDV) được tính bằng chỉ số đã sử dụng (ChiSoDV) nhân với đơn giá (DonGia) của dịch vụ đó. Hãy viết Trigger để tạo ràng buộc trên cho thao tác SỬA một chi tiết sử dụng dịch vụ.',
    starterSql: `CREATE TRIGGER TRG_CHITIETTTDV_Update\nON CHITIETTTDV\nFOR UPDATE\nAS\nBEGIN\n    -- Kiểm tra hoặc tự động cập nhật ThanhTien khi UPDATE trên CHITIETTTDV\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CHITIETTTDV_Update
ON CHITIETTTDV
FOR UPDATE
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN DICHVU dv ON i.MADV = dv.MaDV
        WHERE i.ThanhTien <> i.ChiSoDV * dv.DonGia
    )
    BEGIN
        RAISERROR(N'Thành tiền sau khi sửa không khớp Chỉ số * Đơn giá!', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;`,
    hint: 'Bắt sự kiện FOR UPDATE trên bảng CHITIETTTDV; kiểm tra dữ liệu mới trong bảng ảo inserted kết với DICHVU.',
    trapWarning: 'Đọc kỹ thao tác đề yêu cầu: Đề 101 là THÊM MỚI (FOR INSERT), còn Đề 102 là SỬA (FOR UPDATE).',
    triggerTests: [
      {
        name: 'Cho phép sửa đồng bộ ChiSoDV = 50 và ThanhTien = 200,000 (DV001 giá 4,000)',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 50, ThanhTien = 200000 WHERE MaPTT = 'PT108' AND MADV = 'DV001';"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN ThanhTien = 200000 THEN 1 ELSE 0 END FROM CHITIETTTDV WHERE MaPTT = 'PT108' AND MADV = 'DV001';",
      },
      {
        name: 'Chặn (hoặc tự tính lại) khi sửa ChiSoDV = 50 nhưng để ThanhTien sai = 100,000',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 50, ThanhTien = 100000 WHERE MaPTT = 'PT108' AND MADV = 'DV001';"],
        expectReject: true,
        acceptAutoComputeSql: "SELECT CASE WHEN ThanhTien = 200000 THEN 1 ELSE 0 END FROM CHITIETTTDV WHERE MaPTT = 'PT108' AND MADV = 'DV001';",
      },
    ],
  },
  {
    id: 'TRG_201_23',
    code: 'TH24-201-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 2.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: Cập nhật SoTienDichVu = SUM(ThanhTien) khi THÊM MỚI chi tiết',
    prompt:
      'Số tiền của các dịch vụ đã sử dụng (SoTienDichVu) trong phiếu tính tiền (PHIEUTINHTIEN) được tính bằng tổng thành tiền của các chi tiết sử dụng dịch vụ (ThanhTien) của phiếu tính tiền đó. Hãy viết Trigger cho thao tác THÊM MỚI một chi tiết sử dụng dịch vụ.',
    starterSql: `CREATE TRIGGER TRG_CapNhatSoTienDV_Insert\nON CHITIETTTDV\nFOR INSERT\nAS\nBEGIN\n    -- Cập nhật cột SoTienDichVu của bảng PHIEUTINHTIEN cho các MaPTT vừa thêm\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CapNhatSoTienDV_Insert
ON CHITIETTTDV
FOR INSERT
AS
BEGIN
    UPDATE PHIEUTINHTIEN
    SET SoTienDichVu = (
        SELECT ISNULL(SUM(ct.ThanhTien), 0)
        FROM CHITIETTTDV ct
        WHERE ct.MaPTT = PHIEUTINHTIEN.MaPTT
    )
    WHERE MaPTT IN (SELECT MaPTT FROM inserted);
END;`,
    hint: 'Khi thêm dòng mới vào CHITIETTTDV, bảng cha PHIEUTINHTIEN phải được tự động UPDATE lại SoTienDichVu bằng tổng SUM(ThanhTien) của tất cả chi tiết thuộc MaPTT đó.',
    trapWarning: 'Tính lại tổng từ bảng CHITIETTTDV (SELECT ISNULL(SUM(ThanhTien), 0)...) an toàn hơn cộng dồn thủ công vì tránh được sai lệch dữ liệu ban đầu và hỗ trợ chèn nhiều dòng một lúc.',
    triggerTests: [
      {
        name: 'Thêm mới DV002 (ThanhTien = 80,000) vào PT108 -> SoTienDichVu cập nhật thành 300,000',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT108', 'DV002', 4, 80000);"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN SoTienDichVu = 300000 THEN 1 ELSE 0 END FROM PHIEUTINHTIEN WHERE MaPTT = 'PT108';",
        failHint: 'Sau khi thêm DV002 (80,000) vào PT108 (vốn có 100,000 + 120,000 = 220,000), SoTienDichVu của PT108 phải bằng 300,000.',
      },
    ],
  },
  {
    id: 'TRG_202_23',
    code: 'TH24-202-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 2.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: Cập nhật SoTienDichVu = SUM(ThanhTien) khi XÓA chi tiết',
    prompt:
      'Số tiền của các dịch vụ đã sử dụng (SoTienDichVu) trong phiếu tính tiền (PHIEUTINHTIEN) được tính bằng tổng thành tiền của các chi tiết sử dụng dịch vụ (ThanhTien) của phiếu tính tiền đó. Hãy viết Trigger cho thao tác XÓA một chi tiết sử dụng dịch vụ.',
    starterSql: `CREATE TRIGGER TRG_CapNhatSoTienDV_Delete\nON CHITIETTTDV\nFOR DELETE\nAS\nBEGIN\n    -- Cập nhật SoTienDichVu dựa trên các MaPTT trong bảng deleted\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CapNhatSoTienDV_Delete
ON CHITIETTTDV
FOR DELETE
AS
BEGIN
    UPDATE PHIEUTINHTIEN
    SET SoTienDichVu = (
        SELECT ISNULL(SUM(ct.ThanhTien), 0)
        FROM CHITIETTTDV ct
        WHERE ct.MaPTT = PHIEUTINHTIEN.MaPTT
    )
    WHERE MaPTT IN (SELECT MaPTT FROM deleted);
END;`,
    hint: 'Trong thao tác FOR DELETE, dữ liệu vừa bị xóa nằm trong bảng ảo deleted (bảng inserted rỗng!). Dùng ISNULL(SUM(...), 0) để khi xóa hết chi tiết cuối cùng thì SoTienDichVu về 0 chứ không bị NULL.',
    trapWarning: 'Bẫy phổ biến nhất: quên ISNULL(..., 0) làm SoTienDichVu biến thành NULL khi xóa sạch tất cả dịch vụ của một phiếu tính tiền!',
    triggerTests: [
      {
        name: 'Xóa 1 dịch vụ (DV004 = 120,000) khỏi PT108 -> SoTienDichVu còn 100,000',
        actions: ["DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT108' AND MADV = 'DV004';"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN SoTienDichVu = 100000 THEN 1 ELSE 0 END FROM PHIEUTINHTIEN WHERE MaPTT = 'PT108';",
      },
      {
        name: 'Xóa TẤT CẢ chi tiết của PT108 -> SoTienDichVu phải về 0 (không phải NULL)',
        actions: ["DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT108';"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN SoTienDichVu = 0 THEN 1 ELSE 0 END FROM PHIEUTINHTIEN WHERE MaPTT = 'PT108';",
        failHint: 'Khi xóa hết chi tiết của PT108, SUM(ThanhTien) trả về NULL. Bạn cần bọc ISNULL(SUM(...), 0) để SoTienDichVu = 0.',
      },
    ],
  },
  {
    id: 'TRG_301_23',
    code: 'TH24-301-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 2.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: Cập nhật TriGiaDT = SUM(ThanhTien) khi THÊM MỚI chi tiết đơn thuốc',
    prompt:
      'Trị giá của đơn thuốc (TriGiaDT trong bảng DONTHUOC) được tính bằng tổng thành tiền (ThanhTien) của các chi tiết thuộc đơn thuốc đó (CHITIETDT). Hãy viết Trigger cho thao tác THÊM MỚI một chi tiết đơn thuốc.',
    starterSql: `CREATE TRIGGER TRG_CHITIETDT_Insert\nON CHITIETDT\nFOR INSERT\nAS\nBEGIN\n    -- Cập nhật TriGiaDT trên bảng DONTHUOC\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CHITIETDT_Insert
ON CHITIETDT
FOR INSERT
AS
BEGIN
    UPDATE DONTHUOC
    SET TriGiaDT = (
        SELECT ISNULL(SUM(ct.ThanhTien), 0)
        FROM CHITIETDT ct
        WHERE ct.MaDT = DONTHUOC.MaDT
    )
    WHERE MaDT IN (SELECT MaDT FROM inserted);
END;`,
    hint: 'Tương tự bài Phiếu tính tiền: UPDATE cột TriGiaDT của DONTHUOC theo các MaDT nằm trong bảng ảo inserted.',
    trapWarning: 'Cập nhật đúng cột TriGiaDT (trị giá trước BHYT), không nhầm sang cột TongTienTT.',
    triggerTests: [
      {
        name: 'Thêm TH003 (45,000) vào DT003 (vốn có 85,000) -> TriGiaDT cập nhật thành 130,000',
        actions: ["INSERT INTO CHITIETDT VALUES ('DT003', 'TH003', 3, 45000);"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN TriGiaDT = 130000 THEN 1 ELSE 0 END FROM DONTHUOC WHERE MaDT = 'DT003';",
      },
    ],
  },
  {
    id: 'TRG_302_23',
    code: 'TH24-302-C2.3',
    categoryId: 'CAT_TRIGGER',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 2.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'TRIGGER',
    title: 'Trigger: Cập nhật TriGiaDT = SUM(ThanhTien) khi XÓA chi tiết đơn thuốc',
    prompt:
      'Trị giá của đơn thuốc (TriGiaDT trong bảng DONTHUOC) được tính bằng tổng thành tiền (ThanhTien) của các chi tiết thuộc đơn thuốc đó (CHITIETDT). Hãy viết Trigger cho thao tác XÓA một chi tiết đơn thuốc.',
    starterSql: `CREATE TRIGGER TRG_CHITIETDT_Delete\nON CHITIETDT\nFOR DELETE\nAS\nBEGIN\n    -- Cập nhật TriGiaDT trên bảng DONTHUOC khi xóa chi tiết\nEND;`,
    solutionSql: `CREATE TRIGGER TRG_CHITIETDT_Delete
ON CHITIETDT
FOR DELETE
AS
BEGIN
    UPDATE DONTHUOC
    SET TriGiaDT = (
        SELECT ISNULL(SUM(ct.ThanhTien), 0)
        FROM CHITIETDT ct
        WHERE ct.MaDT = DONTHUOC.MaDT
    )
    WHERE MaDT IN (SELECT MaDT FROM deleted);
END;`,
    hint: 'Lấy danh sách MaDT bị ảnh hưởng từ bảng deleted và bọc ISNULL(SUM(ct.ThanhTien), 0).',
    trapWarning: 'Không dùng bảng inserted trong Trigger FOR DELETE vì khi xóa dòng bảng inserted luôn rỗng!',
    triggerTests: [
      {
        name: 'Xóa TH002 (25,000) khỏi DT003 (vốn có 85,000) -> TriGiaDT còn 60,000',
        actions: ["DELETE FROM CHITIETDT WHERE MaDT = 'DT003' AND MaThuoc = 'TH002';"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN TriGiaDT = 60000 THEN 1 ELSE 0 END FROM DONTHUOC WHERE MaDT = 'DT003';",
      },
      {
        name: 'Xóa hết mọi thuốc khỏi DT003 -> TriGiaDT phải về 0',
        actions: ["DELETE FROM CHITIETDT WHERE MaDT = 'DT003';"],
        expectReject: false,
        verifySql: "SELECT CASE WHEN TriGiaDT = 0 THEN 1 ELSE 0 END FROM DONTHUOC WHERE MaDT = 'DT003';",
      },
    ],
  },
];
