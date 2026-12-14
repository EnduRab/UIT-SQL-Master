/**
 * Final Exam Schemas Part 1 (Đề thi Cuối kỳ UIT):
 * 4. QLCH - Quản lý Bán căn hộ trả góp (HK1 2022-2023: Đề 1 & Đề 2)
 * 5. QLNCKH - Quản lý Nghiên cứu khoa học UIT (HK1 2023-2024: Đề 1 & Đề 2)
 */

export const QLCH_SCHEMA = {
  id: 'QLCH',
  name: 'Quản lý Bán căn hộ trả góp (QLCH)',
  shortName: 'QL Căn hộ',
  examInfo: 'Cuối kỳ HK1 (2022–2023) – Đề 1 & Đề 2',
  description: 'Quản lý khách hàng, phân loại căn hộ, danh mục căn hộ dự án, hình thức trả góp và hợp đồng mua trả góp.',
  tables: [
    {
      name: 'KHACHHANG',
      description: 'Lưu trữ thông tin khách hàng',
      columns: [
        { name: 'MAKH', type: 'char(5)', pk: true, desc: 'Mã khách hàng' },
        { name: 'TENKH', type: 'nvarchar(50)', desc: 'Tên khách hàng' },
        { name: 'NGAYSINH', type: 'smalldatetime', desc: 'Ngày tháng năm sinh' },
        { name: 'DIACHI', type: 'nvarchar(100)', desc: 'Địa chỉ' },
        { name: 'CMND', type: 'varchar(12)', desc: 'Số chứng minh nhân dân' },
      ],
    },
    {
      name: 'LOAICH',
      description: 'Thông tin phân loại căn hộ',
      columns: [
        { name: 'MALCH', type: 'char(5)', pk: true, desc: 'Mã loại căn hộ' },
        { name: 'TENLCH', type: 'nvarchar(30)', desc: 'Tên loại (thông thường, studio, shophouse, penthouse, duplex)' },
        { name: 'NHOMCC', type: 'nvarchar(30)', desc: 'Nhóm chung cư (cao cấp, trung cấp, bình dân)' },
      ],
    },
    {
      name: 'CANHO',
      description: 'Thông tin các căn hộ đang bán tại dự án',
      columns: [
        { name: 'MACH', type: 'char(5)', pk: true, desc: 'Mã căn hộ' },
        { name: 'TENCH', type: 'nvarchar(50)', desc: 'Tên căn hộ' },
        { name: 'MALCH', type: 'char(5)', fk: 'LOAICH(MALCH)', desc: 'Mã loại căn hộ' },
        { name: 'DIENTICH', type: 'float', desc: 'Diện tích (m²)' },
        { name: 'VITRI', type: 'nvarchar(50)', desc: 'Vị trí tầng / tòa' },
        { name: 'SOPHONG', type: 'int', desc: 'Số phòng' },
        { name: 'GIA', type: 'money', desc: 'Giá bán' },
      ],
    },
    {
      name: 'HINHTHUCTG',
      description: 'Hình thức trả góp dự án hỗ trợ',
      columns: [
        { name: 'MAHT', type: 'char(5)', pk: true, desc: 'Mã hình thức' },
        { name: 'TENHT', type: 'nvarchar(50)', desc: 'Tên hình thức trả góp' },
        { name: 'PHANTRAMTT', type: 'float', desc: 'Tỉ lệ % trả trước' },
        { name: 'LAISUAT', type: 'float', desc: 'Lãi suất (%/tháng)' },
        { name: 'KYHAN', type: 'int', desc: 'Kỳ hạn trả góp (tháng)' },
      ],
    },
    {
      name: 'TRAGOP',
      description: 'Thông tin bán trả góp căn hộ cho khách hàng',
      columns: [
        { name: 'MATG', type: 'char(5)', pk: true, desc: 'Mã trả góp' },
        { name: 'MACH', type: 'char(5)', fk: 'CANHO(MACH)', desc: 'Mã căn hộ' },
        { name: 'MAKH', type: 'char(5)', fk: 'KHACHHANG(MAKH)', desc: 'Mã khách hàng' },
        { name: 'MAHT', type: 'char(5)', fk: 'HINHTHUCTG(MAHT)', desc: 'Mã hình thức trả góp' },
        { name: 'NGAYMUA', type: 'smalldatetime', desc: 'Ngày mua' },
        { name: 'SOTIENTT', type: 'money', desc: 'Số tiền phải trả trước' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE KHACHHANG (
      MAKH TEXT PRIMARY KEY,
      TENKH TEXT,
      NGAYSINH TEXT,
      DIACHI TEXT,
      CMND TEXT
    );
    CREATE TABLE LOAICH (
      MALCH TEXT PRIMARY KEY,
      TENLCH TEXT,
      NHOMCC TEXT
    );
    CREATE TABLE CANHO (
      MACH TEXT PRIMARY KEY,
      TENCH TEXT,
      MALCH TEXT,
      DIENTICH REAL,
      VITRI TEXT,
      SOPHONG INTEGER,
      GIA NUMERIC,
      FOREIGN KEY (MALCH) REFERENCES LOAICH(MALCH)
    );
    CREATE TABLE HINHTHUCTG (
      MAHT TEXT PRIMARY KEY,
      TENHT TEXT,
      PHANTRAMTT REAL,
      LAISUAT REAL,
      KYHAN INTEGER
    );
    CREATE TABLE TRAGOP (
      MATG TEXT PRIMARY KEY,
      MACH TEXT,
      MAKH TEXT,
      MAHT TEXT,
      NGAYMUA TEXT,
      SOTIENTT NUMERIC,
      FOREIGN KEY (MACH) REFERENCES CANHO(MACH),
      FOREIGN KEY (MAKH) REFERENCES KHACHHANG(MAKH),
      FOREIGN KEY (MAHT) REFERENCES HINHTHUCTG(MAHT)
    );
  `,
  sampleSeedSql: `
    INSERT INTO KHACHHANG VALUES
      ('KH001', 'Nguyễn Quốc Tuấn', '1982-05-14', 'Quận 1, TP.HCM', '025123451'),
      ('KH002', 'Trần Ngọc Lan', '1985-10-20', 'Quận 3, TP.HCM', '025123452'),
      ('KH003', 'Lê Minh Hoàng', '1990-03-08', 'Thủ Đức, TP.HCM', '025123453'),
      ('KH004', 'Phạm Thu Hương', '1978-12-01', 'Quận 7, TP.HCM', '025123454');

    INSERT INTO LOAICH VALUES
      ('LCH01', 'penthouse', 'cao cấp'),
      ('LCH02', 'duplex', 'cao cấp'),
      ('LCH03', 'shophouse', 'cao cấp'),
      ('LCH04', 'studio', 'trung cấp'),
      ('LCH05', 'thông thường', 'bình dân');

    INSERT INTO CANHO VALUES
      ('CH001', 'Penthouse Sky A1', 'LCH01', 150, 'Tầng 30 Tòa A', 4, 8000000000),
      ('CH002', 'Penthouse Sky A2', 'LCH01', 165, 'Tầng 31 Tòa A', 4, 9000000000),
      ('CH003', 'Duplex Emerald B1', 'LCH02', 120, 'Tầng 20 Tòa B', 4, 5000000000),
      ('CH004', 'Duplex Emerald B2', 'LCH02', 110, 'Tầng 21 Tòa B', 3, 4500000000),
      ('CH005', 'Shophouse Phố Đông 1', 'LCH03', 95, 'Tầng 1 Tòa C', 2, 1800000),
      ('CH006', 'Shophouse Phố Đông 2', 'LCH03', 85, 'Tầng 1 Tòa D', 2, 1600000),
      ('CH007', 'Studio Metro S1', 'LCH04', 45, 'Tầng 8 Tòa E', 1, 1500000000);

    INSERT INTO HINHTHUCTG VALUES
      ('HT001', 'Trả góp Ngắn hạn 24T', 30, 0.8, 24),
      ('HT002', 'Trả góp Trung hạn 60T', 25, 0.9, 60),
      ('HT003', 'Trả góp Dài hạn 180T', 20, 0.75, 180),
      ('HT004', 'Trả góp Ưu đãi 240T', 15, 0.7, 240),
      ('HT005', 'Trả góp Siêu tốc 12T', 50, 0.5, 12);

    INSERT INTO TRAGOP VALUES
      -- KH001 (sinh 1982) mua ngày 1/2/2023; mua TẤT CẢ penthouse cao cấp (CH001, CH002) và cả duplex (CH003); không mua trung cấp
      ('TG001', 'CH001', 'KH001', 'HT003', '2023-02-01', 1600000000),
      ('TG002', 'CH002', 'KH001', 'HT004', '2019-06-15', 1350000000),
      ('TG003', 'CH003', 'KH001', 'HT002', '2022-03-10', 1000000000),
      -- KH002 (sinh 1985) mua ngày 1/2/2023; mua cả cao cấp lẫn trung cấp; mua TẤT CẢ duplex cao cấp (CH003, CH004)
      ('TG004', 'CH003', 'KH002', 'HT002', '2023-02-01', 1250000000),
      ('TG005', 'CH004', 'KH002', 'HT002', '2022-04-12', 900000000),
      ('TG006', 'CH007', 'KH002', 'HT001', '2022-05-20', 450000000),
      -- 11 lượt bán trả góp trong năm 2022 cho LCH03 (cao cấp) để thỏa điều kiện > 10 lượt ở câu 1f
      ('TG007', 'CH005', 'KH003', 'HT002', '2022-01-10', 450000),
      ('TG008', 'CH005', 'KH003', 'HT002', '2022-02-10', 450000),
      ('TG009', 'CH005', 'KH003', 'HT002', '2022-03-10', 450000),
      ('TG010', 'CH005', 'KH003', 'HT002', '2022-04-10', 450000),
      ('TG011', 'CH005', 'KH003', 'HT002', '2022-05-10', 450000),
      ('TG012', 'CH005', 'KH003', 'HT002', '2022-06-10', 450000),
      ('TG013', 'CH006', 'KH004', 'HT002', '2022-07-10', 400000),
      ('TG014', 'CH006', 'KH004', 'HT002', '2022-08-10', 400000),
      ('TG015', 'CH006', 'KH004', 'HT002', '2022-09-10', 400000),
      ('TG016', 'CH006', 'KH004', 'HT002', '2022-10-10', 400000),
      ('TG017', 'CH006', 'KH004', 'HT002', '2022-11-10', 400000);
  `,
  hiddenSeedSql: `
    INSERT INTO KHACHHANG VALUES
      ('KH001', 'Nguyễn Quốc Tuấn', '1982-05-14', 'Quận 1, TP.HCM', '025123451'),
      ('KH002', 'Trần Ngọc Lan', '1985-10-20', 'Quận 3, TP.HCM', '025123452'),
      ('KH003', 'Lê Minh Hoàng', '1990-03-08', 'Thủ Đức, TP.HCM', '025123453'),
      ('KH004', 'Phạm Thu Hương', '1980-01-01', 'Quận 7, TP.HCM', '025123454');

    INSERT INTO LOAICH VALUES
      ('LCH01', 'penthouse', 'cao cấp'),
      ('LCH02', 'duplex', 'cao cấp'),
      ('LCH03', 'shophouse', 'cao cấp'),
      ('LCH04', 'studio', 'trung cấp'),
      ('LCH05', 'thông thường', 'bình dân'),
      ('LCH06', 'duplex', 'trung cấp');

    INSERT INTO CANHO VALUES
      ('CH001', 'Penthouse Sky A1', 'LCH01', 150, 'Tầng 30 Tòa A', 4, 8000000000),
      ('CH002', 'Penthouse Sky A2', 'LCH01', 165, 'Tầng 31 Tòa A', 4, 9000000000),
      ('CH003', 'Duplex Emerald B1', 'LCH02', 120, 'Tầng 20 Tòa B', 4, 5000000000),
      ('CH004', 'Duplex Emerald B2', 'LCH02', 110, 'Tầng 21 Tòa B', 3, 4500000000),
      ('CH005', 'Shophouse Phố Đông 1', 'LCH03', 95, 'Tầng 1 Tòa C', 2, 1800000),
      ('CH006', 'Shophouse Phố Đông 2', 'LCH03', 85, 'Tầng 1 Tòa D', 2, 1600000),
      ('CH007', 'Studio Metro S1', 'LCH04', 45, 'Tầng 8 Tòa E', 1, 1500000000),
      ('CH008', 'Duplex Trung Cấp M1', 'LCH06', 90, 'Tầng 12 Tòa E', 3, 2500000000);

    INSERT INTO HINHTHUCTG VALUES
      ('HT001', 'Trả góp Ngắn hạn 24T', 30, 0.8, 24),
      ('HT002', 'Trả góp Trung hạn 60T', 25, 0.9, 60),
      ('HT003', 'Trả góp Dài hạn 180T', 20, 0.75, 180),
      ('HT004', 'Trả góp Ưu đãi 240T', 15, 0.7, 240),
      ('HT005', 'Trả góp Siêu tốc 12T', 50, 0.5, 12);

    INSERT INTO TRAGOP VALUES
      ('TG001', 'CH001', 'KH001', 'HT003', '2023-02-01', 500000000),
      ('TG002', 'CH002', 'KH001', 'HT004', '2019-06-15', 550000000),
      ('TG018', 'CH003', 'KH001', 'HT002', '2019-08-20', 450000000),
      ('TG003', 'CH003', 'KH001', 'HT002', '2022-03-10', 1000000000),
      ('TG004', 'CH003', 'KH002', 'HT002', '2023-02-01', 1250000000),
      ('TG005', 'CH004', 'KH002', 'HT002', '2022-04-12', 900000000),
      ('TG006', 'CH007', 'KH002', 'HT001', '2022-05-20', 450000000),
      ('TG007', 'CH005', 'KH003', 'HT002', '2022-01-10', 450000),
      ('TG008', 'CH005', 'KH003', 'HT002', '2022-02-10', 450000),
      ('TG009', 'CH005', 'KH003', 'HT002', '2022-03-10', 450000),
      ('TG010', 'CH005', 'KH003', 'HT002', '2022-04-10', 450000),
      ('TG011', 'CH005', 'KH003', 'HT002', '2022-05-10', 450000),
      ('TG012', 'CH005', 'KH003', 'HT002', '2022-06-10', 450000),
      ('TG013', 'CH006', 'KH004', 'HT002', '2022-07-10', 400000),
      ('TG014', 'CH006', 'KH004', 'HT002', '2022-08-10', 400000),
      ('TG015', 'CH006', 'KH004', 'HT002', '2022-09-10', 400000),
      ('TG016', 'CH006', 'KH004', 'HT002', '2022-10-10', 400000),
      ('TG017', 'CH006', 'KH004', 'HT002', '2022-11-10', 400000);
  `,
};

export const QLNCKH_SCHEMA = {
  id: 'QLNCKH',
  name: 'Quản lý Nghiên cứu khoa học UIT (QLNCKH)',
  shortName: 'QL Nghiên cứu KH',
  examInfo: 'Cuối kỳ HK1 (2023–2024) – Đề 1 & Đề 2',
  description: 'Quản lý phòng ban, nhân viên, đề tài NCKH, phân công tham gia đề tài, bài báo khoa học và công bố bài báo.',
  tables: [
    {
      name: 'PHONG',
      description: 'Lưu trữ thông tin phòng ban',
      columns: [
        { name: 'MaPhong', type: 'char(5)', pk: true, desc: 'Mã phòng' },
        { name: 'TenPhong', type: 'nvarchar(50)', desc: 'Tên phòng' },
        { name: 'NhiemVu', type: 'nvarchar(50)', desc: 'Nhiệm vụ của phòng' },
        { name: 'MaTrP', type: 'char(5)', desc: 'Mã nhân viên trưởng phòng' },
      ],
    },
    {
      name: 'NHANVIEN',
      description: 'Lưu trữ thông tin nhân viên',
      columns: [
        { name: 'MaNV', type: 'char(5)', pk: true, desc: 'Mã nhân viên' },
        { name: 'HoTen', type: 'nvarchar(50)', desc: 'Họ tên nhân viên' },
        { name: 'DiaChi', type: 'nvarchar(100)', desc: 'Địa chỉ' },
        { name: 'Email', type: 'varchar(50)', desc: 'Email liên lạc' },
        { name: 'GioiTinh', type: 'nvarchar(10)', desc: 'Giới tính' },
        { name: 'SoDT', type: 'varchar(15)', desc: 'Số điện thoại' },
        { name: 'DanToc', type: 'nvarchar(20)', desc: 'Dân tộc' },
        { name: 'MaPhong', type: 'char(5)', fk: 'PHONG(MaPhong)', desc: 'Mã phòng đang làm việc' },
      ],
    },
    {
      name: 'DETAI',
      description: 'Lưu trữ thông tin đề tài nghiên cứu',
      columns: [
        { name: 'MaDT', type: 'char(5)', pk: true, desc: 'Mã đề tài' },
        { name: 'TenDT', type: 'nvarchar(100)', desc: 'Tên đề tài' },
        { name: 'TomTat', type: 'nvarchar(255)', desc: 'Nội dung tóm tắt' },
        { name: 'LoaiDT', type: 'varchar(5)', desc: 'Loại đề tài (A, B, C: cấp ĐHQG; D1, D2, D3: cấp Trường)' },
        { name: 'KinhPhi', type: 'money', desc: 'Kinh phí thực hiện' },
        { name: 'NgayBD', type: 'smalldatetime', desc: 'Ngày bắt đầu' },
        { name: 'NgayKT', type: 'smalldatetime', desc: 'Ngày kết thúc' },
        { name: 'NghiemThu', type: 'int', desc: 'Trạng thái nghiệm thu (1: đã nghiệm thu, 0: chưa)' },
      ],
    },
    {
      name: 'THAMGIADT',
      description: 'Nhân viên tham gia đề tài',
      columns: [
        { name: 'MaNV', type: 'char(5)', pk: true, fk: 'NHANVIEN(MaNV)', desc: 'Mã nhân viên' },
        { name: 'MaDT', type: 'char(5)', pk: true, fk: 'DETAI(MaDT)', desc: 'Mã đề tài' },
        { name: 'VaiTroDT', type: 'nvarchar(30)', desc: 'Vai trò (chủ nhiệm, thành viên, thư ký)' },
        { name: 'DongGopDT', type: 'float', desc: 'Tỷ lệ % đóng góp' },
      ],
    },
    {
      name: 'BAIBAOKH',
      description: 'Thông tin bài báo khoa học',
      columns: [
        { name: 'MaBB', type: 'char(5)', pk: true, desc: 'Mã bài báo' },
        { name: 'TenBB', type: 'nvarchar(100)', desc: 'Tên bài báo' },
        { name: 'NhaXB', type: 'nvarchar(50)', desc: 'Nhà xuất bản' },
        { name: 'NgayCN', type: 'smalldatetime', desc: 'Ngày chấp nhận' },
        { name: 'NgayCB', type: 'smalldatetime', desc: 'Ngày công bố' },
        { name: 'Hang', type: 'varchar(5)', desc: 'Hạng bài báo (A*, A, B, C)' },
        { name: 'LoaiBB', type: 'nvarchar(30)', desc: 'Loại (tạp chí quốc tế, tạp chí trong nước, hội nghị quốc tế, hội nghị trong nước)' },
        { name: 'MaDT', type: 'char(5)', fk: 'DETAI(MaDT)', desc: 'Sản phẩm của đề tài nào' },
      ],
    },
    {
      name: 'CONGBOBB',
      description: 'Nhân viên công bố bài báo khoa học',
      columns: [
        { name: 'MaNV', type: 'char(5)', pk: true, fk: 'NHANVIEN(MaNV)', desc: 'Mã nhân viên' },
        { name: 'MaBB', type: 'char(5)', pk: true, fk: 'BAIBAOKH(MaBB)', desc: 'Mã bài báo' },
        { name: 'VaiTroBB', type: 'nvarchar(30)', desc: 'Vai trò (tác giả chính, tác giả liên hệ, đồng tác giả)' },
        { name: 'DongGopBB', type: 'float', desc: 'Tỷ lệ % đóng góp vào bài báo' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE PHONG (
      MaPhong TEXT PRIMARY KEY,
      TenPhong TEXT,
      NhiemVu TEXT,
      MaTrP TEXT
    );
    CREATE TABLE NHANVIEN (
      MaNV TEXT PRIMARY KEY,
      HoTen TEXT,
      DiaChi TEXT,
      Email TEXT,
      GioiTinh TEXT,
      SoDT TEXT,
      DanToc TEXT,
      MaPhong TEXT,
      FOREIGN KEY (MaPhong) REFERENCES PHONG(MaPhong)
    );
    CREATE TABLE DETAI (
      MaDT TEXT PRIMARY KEY,
      TenDT TEXT,
      TomTat TEXT,
      LoaiDT TEXT,
      KinhPhi NUMERIC,
      NgayBD TEXT,
      NgayKT TEXT,
      NghiemThu INTEGER
    );
    CREATE TABLE THAMGIADT (
      MaNV TEXT,
      MaDT TEXT,
      VaiTroDT TEXT,
      DongGopDT REAL,
      PRIMARY KEY (MaNV, MaDT),
      FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV),
      FOREIGN KEY (MaDT) REFERENCES DETAI(MaDT)
    );
    CREATE TABLE BAIBAOKH (
      MaBB TEXT PRIMARY KEY,
      TenBB TEXT,
      NhaXB TEXT,
      NgayCN TEXT,
      NgayCB TEXT,
      Hang TEXT,
      LoaiBB TEXT,
      MaDT TEXT,
      FOREIGN KEY (MaDT) REFERENCES DETAI(MaDT)
    );
    CREATE TABLE CONGBOBB (
      MaNV TEXT,
      MaBB TEXT,
      VaiTroBB TEXT,
      DongGopBB REAL,
      PRIMARY KEY (MaNV, MaBB),
      FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV),
      FOREIGN KEY (MaBB) REFERENCES BAIBAOKH(MaBB)
    );
  `,
  sampleSeedSql: `
    INSERT INTO PHONG VALUES
      ('PH01', 'Phòng Trí tuệ Nhân tạo', 'Nghiên cứu', 'NV01'),
      ('PH02', 'Phòng Hệ thống Thông tin', 'Nghiên cứu', 'NV03'),
      ('PH03', 'Phòng Đào tạo Đại học', 'Quản lý đào tạo', 'NV05');

    INSERT INTO NHANVIEN VALUES
      ('NV01', 'Nguyễn Minh Tâm', 'Thủ Đức', 'tamnm@uit.edu.vn', 'Nam', '0911000111', 'Kinh', 'PH01'),
      ('NV02', 'Trần Bảo Ngọc', 'Quận 1', 'ngoctb@uit.edu.vn', 'Nữ', '0911000222', 'Kinh', 'PH01'),
      ('NV03', 'Lê Hoàng Phúc', 'Bình Thạnh', 'phuclh@uit.edu.vn', 'Nam', '0911000333', 'Kinh', 'PH02'),
      ('NV04', 'Phạm Thanh Hà', 'Quận 7', 'hapt@uit.edu.vn', 'Nữ', '0911000444', 'Kinh', 'PH02'),
      ('NV05', 'Đỗ Quốc Việt', 'Gò Vấp', 'vietdq@uit.edu.vn', 'Nam', '0911000555', 'Kinh', 'PH03');

    INSERT INTO DETAI VALUES
      ('DT01', 'Mô hình ngôn ngữ lớn tiếng Việt', 'Nghiên cứu LLM', 'A', 300000000, '2023-01-15', '2024-06-15', 1),
      ('DT02', 'Phân tích dữ liệu y tế thông minh', 'Khai phá dữ liệu', 'B', 200000000, '2023-03-01', '2024-09-01', 1),
      ('DT03', 'Tối ưu truy vấn CSDL phân tán', 'Hệ CSDL', 'D1', 120000000, '2022-05-01', '2023-05-01', 1),
      ('DT04', 'Hệ thống gợi ý học tập', 'EdTech AI', 'D2', 80000000, '2024-01-10', '2024-12-10', 0);

    -- Mọi nhân viên đều tham gia ít nhất 1 đề tài & công bố ít nhất 1 bài báo ở sample để nhất quán, hidden sẽ test thêm
    INSERT INTO THAMGIADT VALUES
      ('NV01', 'DT01', 'chủ nhiệm', 50),
      ('NV01', 'DT02', 'thành viên', 30),
      ('NV01', 'DT03', 'thành viên', 60),
      ('NV02', 'DT01', 'thư ký', 50),
      ('NV03', 'DT02', 'chủ nhiệm', 70),
      ('NV03', 'DT04', 'thành viên', 60),
      ('NV04', 'DT03', 'chủ nhiệm', 40),
      ('NV05', 'DT04', 'thành viên', 40);

    INSERT INTO BAIBAOKH VALUES
      ('BB01', 'Vietnamese LLM Benchmark', 'IEEE', '2023-04-01', '2023-08-15', 'A*', 'tạp chí quốc tế', 'DT01'),
      ('BB02', 'Instruction Tuning for Vietnamese', 'Elsevier', '2023-07-10', '2023-11-20', 'A', 'tạp chí quốc tế', 'DT01'),
      ('BB03', 'Local NLP Workshop Paper', 'ĐHQG', '2023-09-01', '2023-12-05', 'C', 'hội nghị trong nước', 'DT01'),
      ('BB04', 'Smart Healthcare Analytics', 'ACM', '2023-05-15', '2023-10-10', 'A', 'hội nghị quốc tế', 'DT02'),
      ('BB05', 'Clinical Data Mining Framework', 'Springer', '2023-08-20', '2024-01-15', 'B', 'hội nghị quốc tế', 'DT02');

    INSERT INTO CONGBOBB VALUES
      -- NV01 công bố TẤT CẢ tạp chí quốc tế của DT01 (BB01, BB02), vừa là tác giả chính BB01 vừa là đồng tác giả BB04
      ('NV01', 'BB01', 'tác giả chính', 60),
      ('NV01', 'BB02', 'tác giả chính', 50),
      ('NV01', 'BB04', 'đồng tác giả', 30),
      -- NV02 chỉ là đồng tác giả / tác giả liên hệ, KHÔNG phải tác giả chính của bất kỳ bài nào
      ('NV02', 'BB01', 'đồng tác giả', 40),
      ('NV02', 'BB03', 'tác giả liên hệ', 50),
      -- NV03 công bố TẤT CẢ hội nghị quốc tế của DT02 (BB04, BB05)
      ('NV03', 'BB04', 'tác giả chính', 70),
      ('NV03', 'BB05', 'tác giả chính', 60),
      ('NV03', 'BB02', 'đồng tác giả', 50),
      -- NV04 chỉ công bố 1 bài ở PH02; NV05 công bố 1 bài ở PH03
      ('NV04', 'BB05', 'đồng tác giả', 40),
      ('NV05', 'BB03', 'đồng tác giả', 50);
  `,
  hiddenSeedSql: `
    INSERT INTO PHONG VALUES
      ('PH01', 'Phòng Trí tuệ Nhân tạo', 'Nghiên cứu', 'NV01'),
      ('PH02', 'Phòng Hệ thống Thông tin', 'Nghiên cứu', 'NV03'),
      ('PH03', 'Phòng Đào tạo Đại học', 'Quản lý đào tạo', 'NV05');

    INSERT INTO NHANVIEN VALUES
      ('NV01', 'Nguyễn Minh Tâm', 'Thủ Đức', 'tamnm@uit.edu.vn', 'Nam', '0911000111', 'Kinh', 'PH01'),
      ('NV02', 'Trần Bảo Ngọc', 'Quận 1', 'ngoctb@uit.edu.vn', 'Nữ', '0911000222', 'Kinh', 'PH01'),
      ('NV03', 'Lê Hoàng Phúc', 'Bình Thạnh', 'phuclh@uit.edu.vn', 'Nam', '0911000333', 'Kinh', 'PH02'),
      ('NV04', 'Phạm Thanh Hà', 'Quận 7', 'hapt@uit.edu.vn', 'Nữ', '0911000444', 'Kinh', 'PH02'),
      ('NV05', 'Đỗ Quốc Việt', 'Gò Vấp', 'vietdq@uit.edu.vn', 'Nam', '0911000555', 'Kinh', 'PH03'),
      ('NV06', 'Hoàng Gia Bảo', 'Quận 10', 'baohg@uit.edu.vn', 'Nam', '0911000666', 'Kinh', 'PH01');

    INSERT INTO DETAI VALUES
      ('DT01', 'Mô hình ngôn ngữ lớn tiếng Việt', 'Nghiên cứu LLM', 'A', 300000000, '2023-01-15', '2024-06-15', 1),
      ('DT02', 'Phân tích dữ liệu y tế thông minh', 'Khai phá dữ liệu', 'B', 200000000, '2023-03-01', '2024-09-01', 1),
      ('DT03', 'Tối ưu truy vấn CSDL phân tán', 'Hệ CSDL', 'D1', 120000000, '2022-05-01', '2023-05-01', 1),
      ('DT04', 'Hệ thống gợi ý học tập', 'EdTech AI', 'D2', 80000000, '2024-01-10', '2024-12-10', 0);

    -- NV06 ở PH01 chưa tham gia đề tài nào (0 đề tài) và chưa công bố bài báo nào (0 bài báo) -> kiểm tra LEFT JOIN ở câu 1f, 2f, 1d, 2d!
    INSERT INTO THAMGIADT VALUES
      ('NV01', 'DT01', 'chủ nhiệm', 50),
      ('NV01', 'DT02', 'thành viên', 30),
      ('NV01', 'DT03', 'thành viên', 60),
      ('NV02', 'DT01', 'thư ký', 50),
      ('NV03', 'DT02', 'chủ nhiệm', 70),
      ('NV03', 'DT04', 'thành viên', 60),
      ('NV04', 'DT03', 'chủ nhiệm', 40),
      ('NV05', 'DT04', 'thành viên', 40);

    INSERT INTO BAIBAOKH VALUES
      ('BB01', 'Vietnamese LLM Benchmark', 'IEEE', '2023-04-01', '2023-08-15', 'A*', 'tạp chí quốc tế', 'DT01'),
      ('BB02', 'Instruction Tuning for Vietnamese', 'Elsevier', '2023-07-10', '2023-11-20', 'A', 'tạp chí quốc tế', 'DT01'),
      ('BB03', 'Local NLP Workshop Paper', 'ĐHQG', '2023-09-01', '2023-12-05', 'C', 'hội nghị trong nước', 'DT01'),
      ('BB04', 'Smart Healthcare Analytics', 'ACM', '2023-05-15', '2023-10-10', 'A', 'hội nghị quốc tế', 'DT02'),
      ('BB05', 'Clinical Data Mining Framework', 'Springer', '2023-08-20', '2024-01-15', 'B', 'hội nghị quốc tế', 'DT02');

    INSERT INTO CONGBOBB VALUES
      ('NV01', 'BB01', 'tác giả chính', 60),
      ('NV01', 'BB02', 'tác giả chính', 50),
      ('NV01', 'BB04', 'đồng tác giả', 30),
      ('NV02', 'BB01', 'đồng tác giả', 40),
      ('NV02', 'BB03', 'tác giả liên hệ', 50),
      ('NV03', 'BB04', 'tác giả chính', 70),
      ('NV03', 'BB05', 'tác giả chính', 60),
      ('NV03', 'BB02', 'đồng tác giả', 50),
      ('NV04', 'BB05', 'tác giả chính', 40),
      ('NV05', 'BB03', 'đồng tác giả', 50);
  `,
};
