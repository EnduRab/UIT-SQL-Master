/**
 * Final Exam Schemas Part 2 (Đề thi Cuối kỳ UIT):
 * 6. QLVMB - Quản lý Đặt vé máy bay nội địa (HK1 2024-2025: Đề 1 & Đề 2)
 * 7. QLTHUE - Quản lý Thu nhập, Người phụ thuộc & Thuế TNCN (HK1 2025-2026: Đề 1 & Đề 2)
 */

export const QLVMB_SCHEMA = {
  id: 'QLVMB',
  name: 'Quản lý Đặt vé máy bay nội địa (QLVMB)',
  shortName: 'QL Vé máy bay',
  examInfo: 'Cuối kỳ HK1 (2024–2025) – Đề 1 & Đề 2',
  description: 'Quản lý sân bay, chuyến bay, lịch bay thực tế, hạng vé phát hành, khách hàng thành viên, lượt đặt vé và chi tiết vé hành khách.',
  tables: [
    {
      name: 'SANBAY',
      description: 'Lưu trữ thông tin các sân bay',
      columns: [
        { name: 'MaSB', type: 'char(3)', pk: true, desc: 'Mã định danh IATA duy nhất (SGN, HAN, HUI,...)' },
        { name: 'TenSB', type: 'nvarchar(50)', desc: 'Tên sân bay' },
        { name: 'ThanhPho', type: 'nvarchar(50)', desc: 'Thành phố tọa lạc' },
      ],
    },
    {
      name: 'CHUYENBAY',
      description: 'Lưu trữ thông tin chuyến bay',
      columns: [
        { name: 'SoHieuCB', type: 'varchar(10)', pk: true, desc: 'Số hiệu chuyến bay duy nhất' },
        { name: 'SBDi', type: 'char(3)', fk: 'SANBAY(MaSB)', desc: 'Mã sân bay đi' },
        { name: 'SBDen', type: 'char(3)', fk: 'SANBAY(MaSB)', desc: 'Mã sân bay đến' },
        { name: 'SoGioBay', type: 'float', desc: 'Số giờ bay' },
        { name: 'TTKhaiThac', type: 'nvarchar(20)', desc: 'Trạng thái khai thác (Hằng ngày, 246, 357, CN, Ngừng khai thác)' },
      ],
    },
    {
      name: 'LICHBAY',
      description: 'Lịch bay thực tế của từng chuyến bay',
      columns: [
        { name: 'MaLB', type: 'varchar(15)', pk: true, desc: 'Mã lịch bay' },
        { name: 'SoHieuCB', type: 'varchar(10)', fk: 'CHUYENBAY(SoHieuCB)', desc: 'Số hiệu chuyến bay' },
        { name: 'GioDi', type: 'datetime', desc: 'Thời gian khởi hành (YYYY-MM-DD HH:MM:SS)' },
        { name: 'GioDen', type: 'datetime', desc: 'Thời gian đến (YYYY-MM-DD HH:MM:SS)' },
        { name: 'LoaiMB', type: 'varchar(20)', desc: 'Loại máy bay khai thác' },
        { name: 'SLVeKT', type: 'int', desc: 'Số lượng vé khai thác tối đa (> 0)' },
        { name: 'TTLichBay', type: 'nvarchar(25)', desc: 'Tình trạng (Chờ cất cánh, Đã cất cánh, Hoàn thành, Hủy lịch bay)' },
      ],
    },
    {
      name: 'LOAIVE',
      description: 'Các loại vé phát hành cho từng lịch bay',
      columns: [
        { name: 'MaLV', type: 'varchar(10)', pk: true, desc: 'Mã loại vé' },
        { name: 'MaLB', type: 'varchar(15)', fk: 'LICHBAY(MaLB)', desc: 'Mã lịch bay' },
        { name: 'HangGhe', type: 'nvarchar(30)', desc: 'Hạng ghế (Phổ thông, Phổ thông tiết kiệm, Thương gia)' },
        { name: 'GiaVe', type: 'money', desc: 'Giá vé mở bán' },
        { name: 'SLVeToiDa', type: 'int', desc: 'Số lượng vé tối đa có thể bán (>= 0)' },
      ],
    },
    {
      name: 'THANHVIEN',
      description: 'Thông tin cá nhân khách hàng thành viên',
      columns: [
        { name: 'MaTV', type: 'char(5)', pk: true, desc: 'Mã thành viên' },
        { name: 'TenTV', type: 'nvarchar(20)', desc: 'Tên thành viên' },
        { name: 'HoTV', type: 'nvarchar(30)', desc: 'Họ và chữ lót thành viên' },
        { name: 'GioiTinh', type: 'nvarchar(10)', desc: 'Giới tính' },
        { name: 'NgaySinh', type: 'smalldatetime', desc: 'Ngày sinh' },
        { name: 'Email', type: 'varchar(50)', desc: 'Email' },
        { name: 'SoDT', type: 'varchar(15)', desc: 'Số điện thoại' },
        { name: 'GiayToTT', type: 'varchar(20)', desc: 'CCCD hoặc Hộ chiếu' },
      ],
    },
    {
      name: 'DATVE',
      description: 'Các lượt đặt vé của khách hàng thành viên',
      columns: [
        { name: 'MaDV', type: 'varchar(10)', pk: true, desc: 'Mã đặt vé' },
        { name: 'MaLB', type: 'varchar(15)', fk: 'LICHBAY(MaLB)', desc: 'Mã lịch bay' },
        { name: 'MaTV', type: 'char(5)', fk: 'THANHVIEN(MaTV)', desc: 'Mã khách hàng thành viên' },
        { name: 'ThoiGianDV', type: 'datetime', desc: 'Thời gian đặt vé' },
        { name: 'SLVe', type: 'int', desc: 'Số lượng vé đã đặt (= số chi tiết đặt vé)' },
        { name: 'TongTienTT', type: 'money', desc: 'Tổng số tiền thanh toán thực tế' },
        { name: 'TTDatVe', type: 'nvarchar(25)', desc: 'Tình trạng (Đã thanh toán, Chưa thanh toán, Hủy)' },
      ],
    },
    {
      name: 'CTDV',
      description: 'Chi tiết đặt vé của từng hành khách',
      columns: [
        { name: 'MaCTDV', type: 'varchar(10)', pk: true, desc: 'Mã chi tiết đặt vé' },
        { name: 'MaDV', type: 'varchar(10)', fk: 'DATVE(MaDV)', desc: 'Mã đặt vé' },
        { name: 'TenHK', type: 'nvarchar(20)', desc: 'Tên hành khách' },
        { name: 'HoHK', type: 'nvarchar(30)', desc: 'Họ hành khách' },
        { name: 'GioiTinh', type: 'nvarchar(10)', desc: 'Giới tính' },
        { name: 'NgaySinh', type: 'smalldatetime', desc: 'Ngày sinh hành khách' },
        { name: 'MaLV', type: 'varchar(10)', fk: 'LOAIVE(MaLV)', desc: 'Mã loại vé' },
        { name: 'GiaVeTT', type: 'money', desc: 'Giá vé thực tế khi thanh toán' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE SANBAY (
      MaSB TEXT PRIMARY KEY,
      TenSB TEXT,
      ThanhPho TEXT
    );
    CREATE TABLE CHUYENBAY (
      SoHieuCB TEXT PRIMARY KEY,
      SBDi TEXT,
      SBDen TEXT,
      SoGioBay REAL,
      TTKhaiThac TEXT,
      FOREIGN KEY (SBDi) REFERENCES SANBAY(MaSB),
      FOREIGN KEY (SBDen) REFERENCES SANBAY(MaSB)
    );
    CREATE TABLE LICHBAY (
      MaLB TEXT PRIMARY KEY,
      SoHieuCB TEXT,
      GioDi TEXT,
      GioDen TEXT,
      LoaiMB TEXT,
      SLVeKT INTEGER,
      TTLichBay TEXT,
      FOREIGN KEY (SoHieuCB) REFERENCES CHUYENBAY(SoHieuCB)
    );
    CREATE TABLE LOAIVE (
      MaLV TEXT PRIMARY KEY,
      MaLB TEXT,
      HangGhe TEXT,
      GiaVe NUMERIC,
      SLVeToiDa INTEGER,
      FOREIGN KEY (MaLB) REFERENCES LICHBAY(MaLB)
    );
    CREATE TABLE THANHVIEN (
      MaTV TEXT PRIMARY KEY,
      TenTV TEXT,
      HoTV TEXT,
      GioiTinh TEXT,
      NgaySinh TEXT,
      Email TEXT,
      SoDT TEXT,
      GiayToTT TEXT
    );
    CREATE TABLE DATVE (
      MaDV TEXT PRIMARY KEY,
      MaLB TEXT,
      MaTV TEXT,
      ThoiGianDV TEXT,
      SLVe INTEGER,
      TongTienTT NUMERIC,
      TTDatVe TEXT,
      FOREIGN KEY (MaLB) REFERENCES LICHBAY(MaLB),
      FOREIGN KEY (MaTV) REFERENCES THANHVIEN(MaTV)
    );
    CREATE TABLE CTDV (
      MaCTDV TEXT PRIMARY KEY,
      MaDV TEXT,
      TenHK TEXT,
      HoHK TEXT,
      GioiTinh TEXT,
      NgaySinh TEXT,
      MaLV TEXT,
      GiaVeTT NUMERIC,
      FOREIGN KEY (MaDV) REFERENCES DATVE(MaDV),
      FOREIGN KEY (MaLV) REFERENCES LOAIVE(MaLV)
    );
  `,
  sampleSeedSql: `
    INSERT INTO SANBAY VALUES
      ('SGN', 'Tân Sơn Nhất', 'TP. Hồ Chí Minh'),
      ('HAN', 'Nội Bài', 'Hà Nội'),
      ('HUI', 'Phú Bài', 'Huế'),
      ('DAD', 'Đà Nẵng', 'Đà Nẵng');

    INSERT INTO CHUYENBAY VALUES
      ('VN121', 'SGN', 'HAN', 2.0, 'Hằng ngày'),
      ('VN250', 'SGN', 'HUI', 1.5, 'Hằng ngày'),
      ('VN101', 'SGN', 'DAD', 1.25, '246'),
      ('VN602', 'HAN', 'SGN', 2.1, 'Hằng ngày'),
      ('VN330', 'SGN', 'HAN', 2.0, '357');

    INSERT INTO LICHBAY VALUES
      ('VN121-201224', 'VN121', '2024-12-20 10:30:00', '2024-12-20 12:30:00', 'Airbus A321', 5, 'Hoàn thành'),
      ('VN250-221224', 'VN250', '2024-12-22 11:00:00', '2024-12-22 12:30:00', 'Airbus A320', 4, 'Hoàn thành'),
      ('VN101-080125', 'VN101', '2025-01-08 07:00:00', '2025-01-08 08:15:00', 'Airbus A321', 2, 'Chờ cất cánh'),
      ('VN602-080125', 'VN602', '2025-01-08 08:15:00', '2025-01-08 10:20:00', 'Boeing 787', 4, 'Chờ cất cánh'),
      ('VN330-150125', 'VN330', '2025-01-15 09:00:00', '2025-01-15 11:00:00', 'Airbus A350', 3, 'Chờ cất cánh');

    INSERT INTO LOAIVE VALUES
      ('LV01', 'VN121-201224', 'Thương gia', 12000000, 2),
      ('LV02', 'VN121-201224', 'Phổ thông', 3000000, 3),
      ('LV03', 'VN250-221224', 'Thương gia', 8000000, 2),
      ('LV04', 'VN250-221224', 'Phổ thông', 2000000, 2),
      -- VN101-080125 có SLVeKT = 2, gồm LV05 (1 vé) và LV06 (1 vé) -> sẽ được đặt hết cả 2 vé!
      ('LV05', 'VN101-080125', 'Thương gia', 6000000, 1),
      ('LV06', 'VN101-080125', 'Phổ thông', 1800000, 1),
      -- VN602-080125 có 2 loại vé LV07, LV08
      ('LV07', 'VN602-080125', 'Thương gia', 11000000, 2),
      ('LV08', 'VN602-080125', 'Phổ thông', 2800000, 2),
      -- VN330-150125 có LV09 (SLVeToiDa = 2, đặt hết 2 vé) và LV10 (SLVeToiDa = 1, chưa đặt)
      ('LV09', 'VN330-150125', 'Thương gia', 9500000, 2),
      ('LV10', 'VN330-150125', 'Phổ thông', 2500000, 1);

    INSERT INTO THANHVIEN VALUES
      ('TV001', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'an@gmail.com', '0901111111', '079092001111'),
      ('TV002', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'binh@gmail.com', '0902222222', '079095002222'),
      ('TV003', 'Châu', 'Lê Minh', 'Nữ', '1989-06-10', 'chau@gmail.com', '0903333333', '079089003333');

    INSERT INTO DATVE VALUES
      -- DV01: TV001 đặt năm 2024, Đã thanh toán, đặt đồng thời cả Thương gia (12tr > 10tr) và Phổ thông
      ('DV01', 'VN121-201224', 'TV001', '2024-12-01 09:00:00', 2, 15000000, 'Đã thanh toán'),
      -- DV02: TV002 đặt năm 2024 (tháng 12), chỉ đặt Thương gia 8tr (<= 10tr) và Phổ thông -> thỏa câu 2c (chưa từng đặt Thương gia > 10tr)
      ('DV02', 'VN250-221224', 'TV002', '2024-12-10 14:00:00', 2, 10000000, 'Đã thanh toán'),
      -- DV03: TV001 đặt TẤT CẢ loại vé của VN101-080125 (2 vé = SLVeKT -> đặt hết vé lịch bay này!)
      ('DV03', 'VN101-080125', 'TV001', '2024-12-28 10:00:00', 2, 7800000, 'Đã thanh toán'),
      -- DV04: TV003 đặt TẤT CẢ loại vé của VN602-080125
      ('DV04', 'VN602-080125', 'TV003', '2024-12-29 15:30:00', 2, 13800000, 'Đã thanh toán'),
      -- DV05: TV002 đặt hết 2 vé của LV09 trên chuyến VN330-150125
      ('DV05', 'VN330-150125', 'TV002', '2025-01-05 11:00:00', 2, 19000000, 'Đã thanh toán');

    INSERT INTO CTDV VALUES
      ('CT01', 'DV01', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'LV01', 12000000),
      ('CT02', 'DV01', 'Ánh', 'Nguyễn Thị', 'Nữ', '1994-03-10', 'LV02', 3000000),
      ('CT03', 'DV02', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'LV03', 8000000),
      ('CT04', 'DV02', 'Bảo', 'Trần Quốc', 'Nam', '1993-07-20', 'LV04', 2000000),
      ('CT05', 'DV03', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'LV05', 6000000),
      ('CT06', 'DV03', 'Ánh', 'Nguyễn Thị', 'Nữ', '1994-03-10', 'LV06', 1800000),
      ('CT07', 'DV04', 'Châu', 'Lê Minh', 'Nữ', '1989-06-10', 'LV07', 11000000),
      ('CT08', 'DV04', 'Cường', 'Lê Văn', 'Nam', '1988-02-15', 'LV08', 2800000),
      ('CT09', 'DV05', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'LV09', 9500000),
      ('CT10', 'DV05', 'Bách', 'Trần Gia', 'Nam', '2020-05-01', 'LV09', 9500000);
  `,
  hiddenSeedSql: `
    INSERT INTO SANBAY VALUES
      ('SGN', 'Tân Sơn Nhất', 'TP. Hồ Chí Minh'),
      ('HAN', 'Nội Bài', 'Hà Nội'),
      ('HUI', 'Phú Bài', 'Huế'),
      ('DAD', 'Đà Nẵng', 'Đà Nẵng'),
      ('CXR', 'Cam Ranh', 'Khánh Hòa');

    INSERT INTO CHUYENBAY VALUES
      ('VN121', 'SGN', 'HAN', 2.0, 'Hằng ngày'),
      ('VN250', 'SGN', 'HUI', 1.5, 'Hằng ngày'),
      ('VN101', 'SGN', 'DAD', 1.25, '246'),
      ('VN602', 'HAN', 'SGN', 2.1, 'Hằng ngày'),
      ('VN330', 'SGN', 'HAN', 2.0, '357');

    INSERT INTO LICHBAY VALUES
      ('VN121-201224', 'VN121', '2024-12-20 10:30:00', '2024-12-20 12:30:00', 'Airbus A321', 5, 'Hoàn thành'),
      ('VN250-221224', 'VN250', '2024-12-22 11:00:00', '2024-12-22 12:30:00', 'Airbus A320', 4, 'Hoàn thành'),
      ('VN101-080125', 'VN101', '2025-01-08 07:00:00', '2025-01-08 08:15:00', 'Airbus A321', 2, 'Chờ cất cánh'),
      ('VN602-080125', 'VN602', '2025-01-08 08:15:00', '2025-01-08 10:20:00', 'Boeing 787', 4, 'Chờ cất cánh'),
      ('VN330-150125', 'VN330', '2025-01-15 09:00:00', '2025-01-15 11:00:00', 'Airbus A350', 3, 'Chờ cất cánh');

    INSERT INTO LOAIVE VALUES
      ('LV01', 'VN121-201224', 'Thương gia', 12000000, 2),
      ('LV02', 'VN121-201224', 'Phổ thông', 3000000, 3),
      ('LV02B', 'VN121-201224', 'Phổ thông tiết kiệm', 1900000, 2),
      ('LV03', 'VN250-221224', 'Thương gia', 8000000, 2),
      ('LV04', 'VN250-221224', 'Phổ thông', 2000000, 2),
      ('LV05', 'VN101-080125', 'Thương gia', 6000000, 1),
      ('LV06', 'VN101-080125', 'Phổ thông', 1800000, 1),
      ('LV07', 'VN602-080125', 'Thương gia', 11000000, 2),
      ('LV08', 'VN602-080125', 'Phổ thông', 2800000, 2),
      ('LV09', 'VN330-150125', 'Thương gia', 9500000, 2),
      ('LV10', 'VN330-150125', 'Phổ thông', 2500000, 1);

    INSERT INTO THANHVIEN VALUES
      ('TV001', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'an@gmail.com', '0901111111', '079092001111'),
      ('TV002', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'binh@gmail.com', '0902222222', '079095002222'),
      ('TV003', 'Châu', 'Lê Minh', 'Nữ', '1989-06-10', 'chau@gmail.com', '0903333333', '079089003333');

    INSERT INTO DATVE VALUES
      ('DV01', 'VN121-201224', 'TV001', '2024-12-01 09:00:00', 2, 15000000, 'Đã thanh toán'),
      ('DV02', 'VN250-221224', 'TV002', '2024-12-10 14:00:00', 2, 10000000, 'Đã thanh toán'),
      ('DV03', 'VN101-080125', 'TV001', '2024-12-28 10:00:00', 2, 7800000, 'Đã thanh toán'),
      ('DV04', 'VN602-080125', 'TV003', '2024-12-29 15:30:00', 2, 13800000, 'Đã thanh toán'),
      ('DV05', 'VN330-150125', 'TV002', '2025-01-05 11:00:00', 2, 19000000, 'Đã thanh toán');

    INSERT INTO CTDV VALUES
      ('CT01', 'DV01', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'LV01', 12000000),
      ('CT02', 'DV01', 'Ánh', 'Nguyễn Thị', 'Nữ', '1994-03-10', 'LV02', 3000000),
      ('CT03', 'DV02', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'LV03', 8000000),
      ('CT04', 'DV02', 'Bảo', 'Trần Quốc', 'Nam', '1993-07-20', 'LV04', 2000000),
      ('CT05', 'DV03', 'An', 'Nguyễn Văn', 'Nam', '1992-12-05', 'LV05', 6000000),
      ('CT06', 'DV03', 'Ánh', 'Nguyễn Thị', 'Nữ', '1994-03-10', 'LV06', 1800000),
      ('CT07', 'DV04', 'Châu', 'Lê Minh', 'Nữ', '1989-06-10', 'LV07', 11000000),
      ('CT08', 'DV04', 'Cường', 'Lê Văn', 'Nam', '1988-02-15', 'LV08', 2800000),
      ('CT09', 'DV05', 'Bình', 'Trần Thị', 'Nữ', '1995-12-18', 'LV09', 9500000),
      ('CT10', 'DV05', 'Bách', 'Trần Gia', 'Nam', '2020-05-01', 'LV09', 9500000);
  `,
};

export const QLTHUE_SCHEMA = {
  id: 'QLTHUE',
  name: 'Quản lý Thu nhập & Thuế TNCN (QLTHUE)',
  shortName: 'QL Thuế TNCN',
  examInfo: 'Cuối kỳ HK1 (2025–2026) – Đề 1 & Đề 2',
  description: 'Quản lý người nộp thuế, hồ sơ quyết toán thuế hằng năm, danh mục loại thu nhập, các khoản thu nhập, người phụ thuộc, giảm trừ và các đợt đóng thuế.',
  tables: [
    {
      name: 'NGUOINOPTHUE',
      description: 'Lưu trữ thông tin người nộp thuế',
      columns: [
        { name: 'MaNNT', type: 'char(5)', pk: true, desc: 'Mã người nộp thuế duy nhất' },
        { name: 'HoTen', type: 'nvarchar(50)', desc: 'Họ tên người nộp thuế' },
        { name: 'MSTCN', type: 'varchar(15)', desc: 'Mã số thuế cá nhân' },
        { name: 'CCCD', type: 'varchar(12)', desc: 'Số căn cước công dân' },
        { name: 'DiaChiTT', type: 'nvarchar(100)', desc: 'Địa chỉ thường trú' },
      ],
    },
    {
      name: 'QTTHUE',
      description: 'Thông tin quyết toán thuế theo năm',
      columns: [
        { name: 'MaQT', type: 'char(6)', pk: true, desc: 'Mã quyết toán thuế' },
        { name: 'MaNNT', type: 'char(5)', fk: 'NGUOINOPTHUE(MaNNT)', desc: 'Mã người nộp thuế' },
        { name: 'NamTT', type: 'int', desc: 'Năm tính thuế' },
        { name: 'TNCT', type: 'money', desc: 'Tổng thu nhập chịu thuế trong năm' },
        { name: 'TNKCT', type: 'money', desc: 'Tổng thu nhập không chịu thuế trong năm' },
        { name: 'ThuePhaiNop', type: 'money', desc: 'Số tiền thuế phải nộp' },
        { name: 'TTQT', type: 'nvarchar(25)', desc: 'Trạng thái (Chưa hoàn thành, Đã hoàn thành)' },
      ],
    },
    {
      name: 'LOAITHUNHAP',
      description: 'Danh mục các loại thu nhập',
      columns: [
        { name: 'MaLTN', type: 'char(5)', pk: true, desc: 'Mã loại thu nhập' },
        { name: 'TenLTN', type: 'nvarchar(50)', desc: 'Tên loại thu nhập' },
        { name: 'MoTa', type: 'nvarchar(100)', desc: 'Mô tả' },
        { name: 'ChiuThue', type: 'int', desc: '1: chịu thuế, 0: không chịu thuế' },
      ],
    },
    {
      name: 'THUNHAP',
      description: 'Khoản thu nhập phát sinh của người nộp thuế',
      columns: [
        { name: 'MaTN', type: 'char(6)', pk: true, desc: 'Mã thu nhập duy nhất' },
        { name: 'MaQT', type: 'char(6)', fk: 'QTTHUE(MaQT)', desc: 'Mã quyết toán thuế' },
        { name: 'NoiDung', type: 'nvarchar(100)', desc: 'Nội dung khoản thu nhập' },
        { name: 'MaLTN', type: 'char(5)', fk: 'LOAITHUNHAP(MaLTN)', desc: 'Mã loại thu nhập' },
        { name: 'NgTN', type: 'smalldatetime', desc: 'Ngày phát sinh' },
        { name: 'SoTien', type: 'money', desc: 'Số tiền thu nhập' },
      ],
    },
    {
      name: 'NGUOIPHUTHUOC',
      description: 'Thông tin người phụ thuộc của người nộp thuế',
      columns: [
        { name: 'MaNPT', type: 'char(6)', pk: true, desc: 'Mã người phụ thuộc' },
        { name: 'HoTen', type: 'nvarchar(50)', desc: 'Họ tên người phụ thuộc' },
        { name: 'NgSinh', type: 'smalldatetime', desc: 'Ngày sinh' },
        { name: 'SoDD', type: 'varchar(15)', desc: 'Số định danh cá nhân' },
        { name: 'MaNNT', type: 'char(5)', fk: 'NGUOINOPTHUE(MaNNT)', desc: 'Mã người nộp thuế' },
        { name: 'QuanHe', type: 'nvarchar(20)', desc: 'Quan hệ (Con, Mẹ, Cha,...)' },
        { name: 'NgBD', type: 'smalldatetime', desc: 'Ngày bắt đầu xét giảm trừ' },
        { name: 'NgKT', type: 'smalldatetime', desc: 'Ngày kết thúc (NULL nếu còn hiệu lực)' },
      ],
    },
    {
      name: 'GIAMTRUNPT',
      description: 'Thông tin giảm trừ người phụ thuộc theo kỳ quyết toán',
      columns: [
        { name: 'MaQT', type: 'char(6)', pk: true, fk: 'QTTHUE(MaQT)', desc: 'Mã quyết toán thuế' },
        { name: 'MaNPT', type: 'char(6)', pk: true, fk: 'NGUOIPHUTHUOC(MaNPT)', desc: 'Mã người phụ thuộc' },
        { name: 'SoThangGT', type: 'int', desc: 'Số tháng được giảm trừ (1..12)' },
        { name: 'SoTienGT', type: 'money', desc: 'Số tiền giảm trừ' },
      ],
    },
    {
      name: 'DONGTHUE',
      description: 'Các lần đóng tiền để quyết toán thuế',
      columns: [
        { name: 'MaDT', type: 'char(6)', pk: true, desc: 'Mã đóng tiền thuế' },
        { name: 'MaQT', type: 'char(6)', fk: 'QTTHUE(MaQT)', desc: 'Mã quyết toán thuế' },
        { name: 'NgDong', type: 'smalldatetime', desc: 'Ngày đóng tiền' },
        { name: 'SoTienDong', type: 'money', desc: 'Số tiền đóng' },
        { name: 'HTDong', type: 'nvarchar(20)', desc: 'Hình thức đóng (Chuyển khoản, Tiền mặt)' },
      ],
    },
  ],
  ddlSql: `
    CREATE TABLE NGUOINOPTHUE (
      MaNNT TEXT PRIMARY KEY,
      HoTen TEXT,
      MSTCN TEXT,
      CCCD TEXT,
      DiaChiTT TEXT
    );
    CREATE TABLE QTTHUE (
      MaQT TEXT PRIMARY KEY,
      MaNNT TEXT,
      NamTT INTEGER,
      TNCT NUMERIC,
      TNKCT NUMERIC,
      ThuePhaiNop NUMERIC,
      TTQT TEXT,
      FOREIGN KEY (MaNNT) REFERENCES NGUOINOPTHUE(MaNNT)
    );
    CREATE TABLE LOAITHUNHAP (
      MaLTN TEXT PRIMARY KEY,
      TenLTN TEXT,
      MoTa TEXT,
      ChiuThue INTEGER
    );
    CREATE TABLE THUNHAP (
      MaTN TEXT PRIMARY KEY,
      MaQT TEXT,
      NoiDung TEXT,
      MaLTN TEXT,
      NgTN TEXT,
      SoTien NUMERIC,
      FOREIGN KEY (MaQT) REFERENCES QTTHUE(MaQT),
      FOREIGN KEY (MaLTN) REFERENCES LOAITHUNHAP(MaLTN)
    );
    CREATE TABLE NGUOIPHUTHUOC (
      MaNPT TEXT PRIMARY KEY,
      HoTen TEXT,
      NgSinh TEXT,
      SoDD TEXT,
      MaNNT TEXT,
      QuanHe TEXT,
      NgBD TEXT,
      NgKT TEXT,
      FOREIGN KEY (MaNNT) REFERENCES NGUOINOPTHUE(MaNNT)
    );
    CREATE TABLE GIAMTRUNPT (
      MaQT TEXT,
      MaNPT TEXT,
      SoThangGT INTEGER,
      SoTienGT NUMERIC,
      PRIMARY KEY (MaQT, MaNPT),
      FOREIGN KEY (MaQT) REFERENCES QTTHUE(MaQT),
      FOREIGN KEY (MaNPT) REFERENCES NGUOIPHUTHUOC(MaNPT)
    );
    CREATE TABLE DONGTHUE (
      MaDT TEXT PRIMARY KEY,
      MaQT TEXT,
      NgDong TEXT,
      SoTienDong NUMERIC,
      HTDong TEXT,
      FOREIGN KEY (MaQT) REFERENCES QTTHUE(MaQT)
    );
  `,
  sampleSeedSql: `
    INSERT INTO NGUOINOPTHUE VALUES
      ('NNT01', 'Phạm Quốc Khánh', '07012026', '079090111222', 'Quận 1, TP.HCM'),
      ('NNT02', 'Nguyễn Hải Đăng', '88022026', '079088222333', 'Thủ Đức, TP.HCM'),
      ('NNT03', 'Lê Thu Trang', '99032026', '079095333444', 'Quận 3, TP.HCM'),
      ('NNT04', 'Trần Minh Quân', '77042026', '079092444555', 'Đà Nẵng');

    INSERT INTO LOAITHUNHAP VALUES
      ('LTN01', 'Lương cơ bản', 'Tiền lương chính hằng tháng', 1),
      ('LTN02', 'Phụ cấp chức vụ', 'Phụ cấp quản lý chức vụ', 1),
      ('LTN03', 'Thưởng lễ tết', 'Tiền thưởng các dịp lễ tết', 1),
      ('LTN04', 'Phụ cấp ăn trưa', 'Hỗ trợ tiền ăn ca miễn thuế', 0),
      ('LTN05', 'Trợ cấp công tác phí', 'Khoán công tác phí không chịu thuế', 0);

    -- QT01 (NNT01, 2025, Đã hoàn thành): tổng TN = 500tr + 40tr = 540tr (CAO NHẤT), đóng 1 lần duy nhất, có đủ tất cả loại KCT (LTN04, LTN05), có NPT 12 tháng
    -- QT02 (NNT02, 2025, Đã hoàn thành): TNCT = 260tr (> 200tr), TNKCT = 10tr -> tổng = 270tr, KHÔNG có NPT nào giảm trừ 12 tháng (chỉ có 6 tháng)
    -- QT03 (NNT03, 2025, Đã hoàn thành): tổng TN = 160tr + 10tr = 170tr (ÍT NHẤT), hoàn thành sau 2 lần đóng tiền (COUNT(MaDT) = 2 > 1), không có NPT nào (test LEFT JOIN = 0)
    -- QT04 (NNT04, 2025, Chưa hoàn thành): có phát sinh tất cả các loại thu nhập chịu thuế (LTN01, LTN02, LTN03)
    INSERT INTO QTTHUE VALUES
      ('QT0001', 'NNT01', 2025, 500000000, 40000000, 35000000, 'Đã hoàn thành'),
      ('QT0002', 'NNT02', 2025, 260000000, 10000000, 15000000, 'Đã hoàn thành'),
      ('QT0003', 'NNT03', 2025, 160000000, 10000000, 6000000, 'Đã hoàn thành'),
      ('QT0004', 'NNT04', 2025, 230000000, 0, 12000000, 'Chưa hoàn thành');

    INSERT INTO THUNHAP VALUES
      ('TN0001', 'QT0001', 'Lương năm 2025', 'LTN01', '2025-03-05', 450000000),
      ('TN0002', 'QT0001', 'Phụ cấp trưởng phòng Q1', 'LTN02', '2025-04-10', 20000000),
      ('TN0003', 'QT0001', 'Thưởng Tết Ất Tỵ', 'LTN03', '2025-01-25', 30000000),
      ('TN0004', 'QT0001', 'Tiền ăn trưa năm 2025', 'LTN04', '2025-06-15', 10000000),
      ('TN0005', 'QT0001', 'Công tác phí năm 2025', 'LTN05', '2025-09-20', 30000000),
      ('TN0006', 'QT0002', 'Lương chính 2025', 'LTN01', '2025-05-05', 235000000),
      ('TN0007', 'QT0002', 'Phụ cấp phó phòng', 'LTN02', '2025-04-10', 15000000),
      ('TN0008', 'QT0002', 'Thưởng lễ 30/4', 'LTN03', '2025-04-28', 10000000),
      ('TN0009', 'QT0002', 'Ăn ca 2025', 'LTN04', '2025-07-01', 10000000),
      ('TN0010', 'QT0003', 'Lương chuyên viên 2025', 'LTN01', '2025-08-10', 160000000),
      ('TN0011', 'QT0003', 'Ăn trưa 2025', 'LTN04', '2025-08-15', 10000000),
      -- QT0004 có đủ tất cả loại chịu thuế: LTN01, LTN02, LTN03
      ('TN0012', 'QT0004', 'Lương kỹ sư 2025', 'LTN01', '2025-02-10', 190000000),
      ('TN0013', 'QT0004', 'Phụ cấp nhóm trưởng', 'LTN02', '2025-05-12', 20000000),
      ('TN0014', 'QT0004', 'Thưởng cuối năm', 'LTN03', '2025-12-20', 20000000);

    INSERT INTO NGUOIPHUTHUOC VALUES
      ('NPT001', 'Phạm Gia Huy', '2018-06-01', '079218001111', 'NNT01', 'Con', '2020-01-01', NULL),
      ('NPT002', 'Nguyễn Thị Lan', '1955-03-10', '079155002222', 'NNT01', 'Mẹ', '2022-01-01', NULL),
      ('NPT003', 'Nguyễn Minh Khang', '2025-07-01', '079225003333', 'NNT02', 'Con', '2025-07-01', NULL);

    INSERT INTO GIAMTRUNPT VALUES
      ('QT0001', 'NPT001', 12, 52800000),
      ('QT0001', 'NPT002', 12, 52800000),
      ('QT0002', 'NPT003', 6, 26400000);

    INSERT INTO DONGTHUE VALUES
      ('DT0001', 'QT0001', '2025-12-28', 35000000, 'Chuyển khoản'),
      ('DT0002', 'QT0002', '2025-12-28', 15000000, 'Chuyển khoản'),
      ('DT0003', 'QT0003', '2025-12-15', 3000000, 'Tiền mặt'),
      ('DT0004', 'QT0003', '2025-12-29', 3000000, 'Chuyển khoản'),
      ('DT0005', 'QT0004', '2025-12-20', 5000000, 'Tiền mặt');
  `,
  hiddenSeedSql: `
    INSERT INTO NGUOINOPTHUE VALUES
      ('NNT01', 'Phạm Quốc Khánh', '07012026', '079090111222', 'Quận 1, TP.HCM'),
      ('NNT02', 'Nguyễn Hải Đăng', '88022026', '079088222333', 'Thủ Đức, TP.HCM'),
      ('NNT03', 'Lê Thu Trang', '99032026', '079095333444', 'Quận 3, TP.HCM'),
      ('NNT04', 'Trần Minh Quân', '77042026', '079092444555', 'Đà Nẵng'),
      ('NNT05', 'Hoàng Bích Phương', '66052026', '079093555666', 'Hà Nội');

    INSERT INTO LOAITHUNHAP VALUES
      ('LTN01', 'Lương cơ bản', 'Tiền lương chính hằng tháng', 1),
      ('LTN02', 'Phụ cấp chức vụ', 'Phụ cấp quản lý chức vụ', 1),
      ('LTN03', 'Thưởng lễ tết', 'Tiền thưởng các dịp lễ tết', 1),
      ('LTN04', 'Phụ cấp ăn trưa', 'Hỗ trợ tiền ăn ca miễn thuế', 0),
      ('LTN05', 'Trợ cấp công tác phí', 'Khoán công tác phí không chịu thuế', 0);

    -- Gài bẫy: NNT05 có cùng tổng thu nhập ít nhất (170tr) với NNT03 nhưng đóng 1 lần duy nhất -> câu 2f phải loại NNT05 và chỉ chọn NNT03!
    INSERT INTO QTTHUE VALUES
      ('QT0001', 'NNT01', 2025, 500000000, 40000000, 35000000, 'Đã hoàn thành'),
      ('QT0002', 'NNT02', 2025, 260000000, 10000000, 15000000, 'Đã hoàn thành'),
      ('QT0003', 'NNT03', 2025, 160000000, 10000000, 6000000, 'Đã hoàn thành'),
      ('QT0004', 'NNT04', 2025, 230000000, 0, 12000000, 'Chưa hoàn thành'),
      ('QT0005', 'NNT05', 2025, 170000000, 0, 5000000, 'Đã hoàn thành');

    INSERT INTO THUNHAP VALUES
      ('TN0001', 'QT0001', 'Lương năm 2025', 'LTN01', '2025-03-05', 450000000),
      ('TN0002', 'QT0001', 'Phụ cấp trưởng phòng Q1', 'LTN02', '2025-04-10', 20000000),
      ('TN0003', 'QT0001', 'Thưởng Tết Ất Tỵ', 'LTN03', '2025-01-25', 30000000),
      ('TN0004', 'QT0001', 'Tiền ăn trưa năm 2025', 'LTN04', '2025-06-15', 10000000),
      ('TN0005', 'QT0001', 'Công tác phí năm 2025', 'LTN05', '2025-09-20', 30000000),
      ('TN0006', 'QT0002', 'Lương chính 2025', 'LTN01', '2025-05-05', 235000000),
      ('TN0007', 'QT0002', 'Phụ cấp phó phòng', 'LTN02', '2025-04-10', 15000000),
      ('TN0008', 'QT0002', 'Thưởng lễ 30/4', 'LTN03', '2025-04-28', 10000000),
      ('TN0009', 'QT0002', 'Ăn ca 2025', 'LTN04', '2025-07-01', 10000000),
      ('TN0010', 'QT0003', 'Lương chuyên viên 2025', 'LTN01', '2025-08-10', 160000000),
      ('TN0011', 'QT0003', 'Ăn trưa 2025', 'LTN04', '2025-08-15', 10000000),
      ('TN0012', 'QT0004', 'Lương kỹ sư 2025', 'LTN01', '2025-02-10', 190000000),
      ('TN0013', 'QT0004', 'Phụ cấp nhóm trưởng', 'LTN02', '2025-05-12', 20000000),
      ('TN0014', 'QT0004', 'Thưởng cuối năm', 'LTN03', '2025-12-20', 20000000),
      ('TN0015', 'QT0005', 'Lương năm 2025', 'LTN01', '2025-09-01', 170000000);

    INSERT INTO NGUOIPHUTHUOC VALUES
      ('NPT001', 'Phạm Gia Huy', '2018-06-01', '079218001111', 'NNT01', 'Con', '2020-01-01', NULL),
      ('NPT002', 'Nguyễn Thị Lan', '1955-03-10', '079155002222', 'NNT01', 'Mẹ', '2022-01-01', NULL),
      ('NPT003', 'Nguyễn Minh Khang', '2025-07-01', '079225003333', 'NNT02', 'Con', '2025-07-01', NULL);

    INSERT INTO GIAMTRUNPT VALUES
      ('QT0001', 'NPT001', 12, 52800000),
      ('QT0001', 'NPT002', 12, 52800000),
      ('QT0002', 'NPT003', 6, 26400000);

    INSERT INTO DONGTHUE VALUES
      ('DT0001', 'QT0001', '2025-12-28', 35000000, 'Chuyển khoản'),
      ('DT0002', 'QT0002', '2025-12-28', 15000000, 'Chuyển khoản'),
      ('DT0003', 'QT0003', '2025-12-15', 3000000, 'Tiền mặt'),
      ('DT0004', 'QT0003', '2025-12-29', 3000000, 'Chuyển khoản'),
      ('DT0005', 'QT0004', '2025-12-20', 5000000, 'Tiền mặt'),
      ('DT0006', 'QT0005', '2025-12-25', 5000000, 'Chuyển khoản');
  `,
};
