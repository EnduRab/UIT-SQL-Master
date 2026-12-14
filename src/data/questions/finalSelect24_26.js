/**
 * 24 câu truy vấn SELECT từ Đề thi Cuối kỳ UIT mới nhất (2024–2026):
 * - QLVMB (Cuối kỳ HK1 2024–2025 – Đề 1 & Đề 2): 12 câu
 * - QLTHUE (Cuối kỳ HK1 2025–2026 – Đề 1 & Đề 2): 12 câu
 */

export const FINAL_SELECT_24_26_QUESTIONS = [
  // ==================== QLVMB: CUỐI KỲ 2024-2025 - ĐỀ 1 (6 CÂU) ====================
  {
    id: 'CK24_D1_A',
    code: 'CK24-Đ1-1.2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: "Lịch bay của chuyến bay khai thác 'Hằng ngày' (Sắp xếp số giờ bay tăng dần)",
    prompt:
      "Liệt kê các mã lịch bay, số hiệu chuyến bay, số giờ bay và trạng thái lịch bay của các chuyến bay có trạng thái khai thác trong tuần là 'Hằng ngày'. Sắp xếp kết quả trả về theo số giờ bay tăng dần.",
    starterSql: `SELECT lb.MaLB, cb.SoHieuCB, cb.SoGioBay, lb.TTLichBay\nFROM LICHBAY lb\nJOIN CHUYENBAY cb ON lb.SoHieuCB = cb.SoHieuCB\n-- Lọc TTKhaiThac và ORDER BY SoGioBay ASC...\n`,
    solutionSql: `SELECT lb.MaLB, cb.SoHieuCB, cb.SoGioBay, lb.TTLichBay
FROM LICHBAY lb
JOIN CHUYENBAY cb ON lb.SoHieuCB = cb.SoHieuCB
WHERE cb.TTKhaiThac = N'Hằng ngày'
ORDER BY cb.SoGioBay ASC;`,
    hint: 'Kết LICHBAY và CHUYENBAY qua SoHieuCB, lọc cb.TTKhaiThac = N\'Hằng ngày\' và ORDER BY cb.SoGioBay ASC.',
    trapWarning: 'Phân biệt rõ cột TTKhaiThac (ở CHUYENBAY) và cột TTLichBay (trạng thái lịch bay ở LICHBAY).',
  },
  {
    id: 'CK24_D1_B',
    code: 'CK24-Đ1-1.2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Chuyến bay xuất phát từ 'Tân Sơn Nhất' lúc 10:30:00 ngày 20/12/2024",
    prompt:
      "Liệt kê số hiệu chuyến bay, mã sân bay đi, mã sân bay đến của những chuyến bay xuất phát từ sân bay có tên 'Tân Sơn Nhất' và có giờ khởi hành là 10:30:00 ngày 20/12/2024.",
    starterSql: `SELECT DISTINCT cb.SoHieuCB, cb.SBDi, cb.SBDen\nFROM CHUYENBAY cb\n-- Kết SANBAY (theo SBDi) và LICHBAY...\n`,
    solutionSql: `SELECT DISTINCT cb.SoHieuCB, cb.SBDi, cb.SBDen
FROM CHUYENBAY cb
JOIN SANBAY sb ON cb.SBDi = sb.MaSB
JOIN LICHBAY lb ON cb.SoHieuCB = lb.SoHieuCB
WHERE sb.TenSB = N'Tân Sơn Nhất'
  AND lb.GioDi = '2024-12-20 10:30:00';`,
    hint: 'Nối cb.SBDi = sb.MaSB (sân bay xuất phát), lọc sb.TenSB = N\'Tân Sơn Nhất\' và lb.GioDi = \'2024-12-20 10:30:00\' (hoặc \'20/12/2024 10:30:00\').',
    trapWarning: 'CHUYENBAY có 2 khóa ngoại trỏ về SANBAY là SBDi và SBDen. Đề hỏi "xuất phát từ" nên bắt buộc nối cb.SBDi = sb.MaSB!',
  },
  {
    id: 'CK24_D1_C',
    code: 'CK24-Đ1-1.2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Lượt đặt vé 'Đã thanh toán' năm 2024 đặt đồng thời cả 'Thương gia' và 'Phổ thông'",
    prompt:
      "Cho biết mã đặt vé, mã lịch bay, mã khách hàng thành viên của các lượt đặt vé có tình trạng 'Đã thanh toán', và đồng thời đặt cả 2 loại vé có hạng ghế 'Thương gia' và 'Phổ thông' trong năm 2024.",
    starterSql: `-- Dùng INTERSECT trên lượt đặt vé năm 2024 Đã thanh toán có chi tiết vé 'Thương gia' và 'Phổ thông'\n`,
    solutionSql: `SELECT dv.MaDV, dv.MaLB, dv.MaTV
FROM DATVE dv
JOIN CTDV ct ON dv.MaDV = ct.MaDV
JOIN LOAIVE lv ON ct.MaLV = lv.MaLV
WHERE dv.TTDatVe = N'Đã thanh toán'
  AND YEAR(dv.ThoiGianDV) = 2024
  AND lv.HangGhe = N'Thương gia'
INTERSECT
SELECT dv.MaDV, dv.MaLB, dv.MaTV
FROM DATVE dv
JOIN CTDV ct ON dv.MaDV = ct.MaDV
JOIN LOAIVE lv ON ct.MaLV = lv.MaLV
WHERE dv.TTDatVe = N'Đã thanh toán'
  AND YEAR(dv.ThoiGianDV) = 2024
  AND lv.HangGhe = N'Phổ thông';`,
    hint: 'Giao trên cùng một lượt đặt vé (dv.MaDV, dv.MaLB, dv.MaTV) có chứa chi tiết vé Thương gia VÀ chi tiết vé Phổ thông.',
    trapWarning: 'Đề yêu cầu "các lượt đặt vé ... đồng thời đặt cả 2 loại vé" nghĩa là trong CÙNG MỘT MaDV phải có cả 2 hạng ghế (INTERSECT theo MaDV, không phải theo MaTV!).',
  },
  {
    id: 'CK24_D1_D',
    code: 'CK24-Đ1-1.2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Thống kê số lượng chi tiết đặt vé năm 2024 của từng loại vé thuộc chuyến bay 'VN121'",
    prompt:
      "Trong các lịch bay có số hiệu chuyến bay 'VN121', thống kê số lượng các chi tiết đặt vé của từng loại vé đã được đặt trong năm 2024. Thông tin hiển thị: Mã loại vé, hạng ghế, số lượng.",
    starterSql: `SELECT lv.MaLV, lv.HangGhe, COUNT(ct.MaCTDV) AS SoLuong\nFROM LICHBAY lb\nJOIN LOAIVE lv ON lb.MaLB = lv.MaLB\n-- Kết CTDV và DATVE để lọc năm đặt 2024...\n`,
    solutionSql: `SELECT lv.MaLV, lv.HangGhe, COUNT(d.MaCTDV) AS SoLuong
FROM LICHBAY lb
JOIN LOAIVE lv ON lb.MaLB = lv.MaLB
LEFT JOIN (
    SELECT ct.MaCTDV, ct.MaLV
    FROM CTDV ct
    JOIN DATVE dv ON ct.MaDV = dv.MaDV
    WHERE YEAR(dv.ThoiGianDV) = 2024
      AND dv.TTDatVe <> N'Hủy'
) AS d ON lv.MaLV = d.MaLV
WHERE lb.SoHieuCB = 'VN121'
GROUP BY lv.MaLV, lv.HangGhe;`,
    hint: 'Dùng LEFT JOIN từ LOAIVE của chuyến VN121 sang các chi tiết đặt vé hợp lệ trong năm 2024 để loại vé chưa có ai đặt (như Phổ thông tiết kiệm ở Hidden Test) vẫn hiện số lượng = 0.',
    trapWarning: 'Năm đặt vé lấy từ cột ThoiGianDV của bảng DATVE (YEAR(dv.ThoiGianDV) = 2024).',
  },
  {
    id: 'CK24_D1_E',
    code: 'CK24-Đ1-1.2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Thành viên đã thanh toán và đặt TẤT CẢ loại vé của lịch bay 'VN101-080125' trong lần đặt vé đó",
    prompt:
      "Tìm mã và tên của khách hàng thành viên đã thanh toán đặt vé và đã đặt tất cả các loại vé của lịch bay có mã 'VN101-080125' trong lần đặt vé đó.",
    starterSql: `SELECT DISTINCT tv.MaTV, tv.TenTV\nFROM THANHVIEN tv\nJOIN DATVE dv ON tv.MaTV = dv.MaTV\nWHERE dv.MaLB = 'VN101-080125'\n  AND dv.TTDatVe = N'Đã thanh toán'\n  AND NOT EXISTS (\n      -- Loại vé của VN101-080125 không có trong chi tiết của lượt đặt vé dv\n  );`,
    solutionSql: `SELECT DISTINCT tv.MaTV, tv.TenTV
FROM THANHVIEN tv
JOIN DATVE dv ON tv.MaTV = dv.MaTV
WHERE dv.MaLB = 'VN101-080125'
  AND dv.TTDatVe = N'Đã thanh toán'
  AND EXISTS (SELECT 1 FROM LOAIVE WHERE MaLB = 'VN101-080125')
  AND NOT EXISTS (
      SELECT 1
      FROM LOAIVE lv
      WHERE lv.MaLB = 'VN101-080125'
        AND NOT EXISTS (
            SELECT 1
            FROM CTDV ct
            WHERE ct.MaDV = dv.MaDV
              AND ct.MaLV = lv.MaLV
        )
  );`,
    hint: 'Chú ý cụm từ "trong lần đặt vé đó": phép chia thực hiện trên từng lượt đặt vé dv.MaDV (ct.MaDV = dv.MaDV), sau đó lấy MaTV, TenTV của khách hàng sở hữu lượt đặt vé đó!',
    trapWarning: 'Bảng THANHVIEN tách riêng cột HoTV và TenTV; đề ghi "mã và tên" tương ứng MaTV, TenTV.',
  },
  {
    id: 'CK24_D1_F',
    code: 'CK24-Đ1-1.2f',
    categoryId: 'CAT_CAPACITY',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 1 – Câu 1.2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Đối chiếu ngưỡng: Lịch bay khởi hành từ 'SGN' năm 2025 đã được đặt hết vé",
    prompt:
      "Trong các chuyến bay khởi hành từ sân bay có mã 'SGN' trong năm 2025, tìm các lịch bay đã được đặt hết vé. Thông tin hiển thị: Số hiệu chuyến bay, mã lịch bay, thời gian khởi hành.",
    starterSql: `SELECT lb.SoHieuCB, lb.MaLB, lb.GioDi\nFROM LICHBAY lb\nJOIN CHUYENBAY cb ON lb.SoHieuCB = cb.SoHieuCB\n-- Kết DATVE / CTDV để so sánh tổng số vé đặt hợp lệ với lb.SLVeKT...\n`,
    solutionSql: `SELECT lb.SoHieuCB, lb.MaLB, lb.GioDi
FROM LICHBAY lb
JOIN CHUYENBAY cb ON lb.SoHieuCB = cb.SoHieuCB
JOIN DATVE dv ON lb.MaLB = dv.MaLB
WHERE cb.SBDi = 'SGN'
  AND YEAR(lb.GioDi) = 2025
  AND dv.TTDatVe <> N'Hủy'
GROUP BY lb.SoHieuCB, lb.MaLB, lb.GioDi, lb.SLVeKT
HAVING SUM(dv.SLVe) = lb.SLVeKT;`,
    hint: 'Lịch bay đặt hết vé khi tổng số vé đã đặt không bị Hủy (SUM(dv.SLVe) hoặc COUNT(ct.MaCTDV) với dv.TTDatVe <> N\'Hủy\') bằng đúng số lượng vé khai thác tối đa lb.SLVeKT.',
    trapWarning: 'Nhớ loại trừ các lượt đặt vé có trạng thái TTDatVe = N\'Hủy\' và đưa lb.SLVeKT vào GROUP BY để dùng được trong mệnh đề HAVING!',
  },

  // ==================== QLVMB: CUỐI KỲ 2024-2025 - ĐỀ 2 (6 CÂU) ====================
  {
    id: 'CK24_D2_A',
    code: 'CK24-Đ2-1.2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: 'Lượt đặt vé của thành viên có sinh nhật tháng 12 (Sắp xếp tổng tiền giảm dần)',
    prompt:
      'Liệt kê các mã đặt vé, mã lịch bay, mã khách hàng thành viên và tổng tiền thanh toán của các khách hàng thành viên có sinh nhật trong tháng 12. Sắp xếp kết quả trả về theo tổng tiền thanh toán giảm dần.',
    starterSql: `SELECT dv.MaDV, dv.MaLB, dv.MaTV, dv.TongTienTT\nFROM DATVE dv\nJOIN THANHVIEN tv ON dv.MaTV = tv.MaTV\n-- Lọc MONTH(tv.NgaySinh) = 12 và ORDER BY TongTienTT DESC...\n`,
    solutionSql: `SELECT dv.MaDV, dv.MaLB, dv.MaTV, dv.TongTienTT
FROM DATVE dv
JOIN THANHVIEN tv ON dv.MaTV = tv.MaTV
WHERE MONTH(tv.NgaySinh) = 12
ORDER BY dv.TongTienTT DESC;`,
    hint: 'Kết DATVE và THANHVIEN, dùng hàm MONTH(tv.NgaySinh) = 12 và ORDER BY dv.TongTienTT DESC.',
    trapWarning: 'Lọc tháng sinh của khách hàng thành viên (tv.NgaySinh), không nhầm sang ngày sinh của hành khách trong CTDV hay ngày đặt vé.',
  },
  {
    id: 'CK24_D2_B',
    code: 'CK24-Đ2-1.2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Chuyến bay có điểm đến 'Phú Bài' và giờ đến 12:30:00 ngày 22/12/2024",
    prompt:
      "Liệt kê số hiệu chuyến bay, mã sân bay đi, mã sân bay đến của những chuyến bay có điểm đến là sân bay có tên 'Phú Bài' và có giờ đến là 12:30:00 ngày 22/12/2024.",
    starterSql: `SELECT DISTINCT cb.SoHieuCB, cb.SBDi, cb.SBDen\nFROM CHUYENBAY cb\n-- Kết SANBAY (theo SBDen) và LICHBAY...\n`,
    solutionSql: `SELECT DISTINCT cb.SoHieuCB, cb.SBDi, cb.SBDen
FROM CHUYENBAY cb
JOIN SANBAY sb ON cb.SBDen = sb.MaSB
JOIN LICHBAY lb ON cb.SoHieuCB = lb.SoHieuCB
WHERE sb.TenSB = N'Phú Bài'
  AND lb.GioDen = '2024-12-22 12:30:00';`,
    hint: 'Ngược với Đề 1: Đề 2 hỏi "điểm đến" và "giờ đến", nên phải nối cb.SBDen = sb.MaSB và lọc trên cột lb.GioDen!',
    trapWarning: 'Kiểm tra kỹ cặp khóa ngoại SBDen (không phải SBDi) và cột GioDen (không phải GioDi).',
  },
  {
    id: 'CK24_D2_C',
    code: 'CK24-Đ2-1.2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Hiệu: Thành viên đặt vé năm 2024 nhưng chưa từng đặt vé 'Thương gia' giá > 10 triệu",
    prompt:
      "Cho biết mã, họ và tên của các khách hàng thành viên có đặt vé trong năm 2024 nhưng chưa từng đặt loại vé nào có hạng ghế 'Thương gia' và có giá lớn hơn 10 triệu trong các lần đặt vé.",
    starterSql: `SELECT DISTINCT tv.MaTV, tv.HoTV, tv.TenTV\nFROM THANHVIEN tv\nJOIN DATVE dv ON tv.MaTV = dv.MaTV\nWHERE YEAR(dv.ThoiGianDV) = 2024\n  AND NOT EXISTS (\n      -- Lần đặt vé của tv có loại vé Thương gia và GiaVe > 10000000\n  );`,
    solutionSql: `SELECT DISTINCT tv.MaTV, tv.HoTV, tv.TenTV
FROM THANHVIEN tv
JOIN DATVE dv ON tv.MaTV = dv.MaTV
WHERE YEAR(dv.ThoiGianDV) = 2024
  AND NOT EXISTS (
      SELECT 1
      FROM DATVE dv2
      JOIN CTDV ct ON dv2.MaDV = ct.MaDV
      JOIN LOAIVE lv ON ct.MaLV = lv.MaLV
      WHERE dv2.MaTV = tv.MaTV
        AND lv.HangGhe = N'Thương gia'
        AND lv.GiaVe > 10000000
  );`,
    hint: 'TV002 có đặt vé hạng Thương gia nhưng giá chỉ 8 triệu và 9.5 triệu (<= 10 triệu), nên TV002 thỏa mãn! Chỉ loại những thành viên từng đặt vé vừa là Thương gia vừa có giá > 10000000.',
    trapWarning: 'Xuất đủ 3 cột: MaTV, HoTV, TenTV ("mã, họ và tên"). Trong subquery NOT EXISTS không giới hạn năm 2024 vì đề ghi "chưa từng đặt ... trong các lần đặt vé".',
  },
  {
    id: 'CK24_D2_D',
    code: 'CK24-Đ2-1.2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi sân bay, tính tổng số lượng vé đã đặt trong tháng 12/2024 khởi hành từ sân bay đó',
    prompt:
      'Với mỗi sân bay, cho biết tổng số lượng vé đã được đặt trong tháng 12 năm 2024 cho các lịch bay của các chuyến bay có điểm khởi hành là sân bay đó. Thông tin hiển thị bao gồm: Mã sân bay, tên sân bay, tổng số lượng vé.',
    starterSql: `SELECT sb.MaSB, sb.TenSB, ISNULL(SUM(d.SLVe), 0) AS TongSLVe\nFROM SANBAY sb\n-- Dùng LEFT JOIN với các lượt đặt vé tháng 12/2024 khởi hành từ sb.MaSB...\n`,
    solutionSql: `SELECT sb.MaSB, sb.TenSB, ISNULL(SUM(d.SLVe), 0) AS TongSLVe
FROM SANBAY sb
LEFT JOIN (
    SELECT cb.SBDi, dv.SLVe
    FROM CHUYENBAY cb
    JOIN LICHBAY lb ON cb.SoHieuCB = lb.SoHieuCB
    JOIN DATVE dv ON lb.MaLB = dv.MaLB
    WHERE YEAR(dv.ThoiGianDV) = 2024
      AND MONTH(dv.ThoiGianDV) = 12
      AND dv.TTDatVe <> N'Hủy'
) AS d ON sb.MaSB = d.SBDi
GROUP BY sb.MaSB, sb.TenSB;`,
    hint: 'Với bài tính TỔNG ("tổng số lượng vé") kết hợp "Với mỗi sân bay", khi LEFT JOIN không có dòng khớp thì SUM(...) sẽ trả về NULL! Bắt buộc dùng ISNULL(SUM(...), 0) hoặc COALESCE(SUM(...), 0) để hiện 0.',
    trapWarning: 'Khác với COUNT(col) tự trả về 0 trên dòng NULL, hàm SUM(col) trả về NULL trên nhóm rỗng — quên ISNULL(..., 0) là mất điểm!',
  },
  {
    id: 'CK24_D2_E',
    code: 'CK24-Đ2-1.2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Lượt đặt vé đặt TẤT CẢ loại vé của chuyến 'VN602' khởi hành 08:15:00 ngày 08/01/2025",
    prompt:
      "Tìm thông tin đặt vé (mã đặt vé, mã khách hàng thành viên) đã đặt tất cả các loại vé của lịch bay có số hiệu chuyến bay 'VN602' khởi hành vào lúc 08:15:00 ngày 08/01/2025.",
    starterSql: `SELECT dv.MaDV, dv.MaTV\nFROM DATVE dv\nJOIN LICHBAY lb ON dv.MaLB = lb.MaLB\nWHERE lb.SoHieuCB = 'VN602'\n  AND lb.GioDi = '2025-01-08 08:15:00'\n  AND NOT EXISTS (\n      -- Loại vé của lịch bay lb mà lượt đặt vé dv chưa đặt\n  );`,
    solutionSql: `SELECT dv.MaDV, dv.MaTV
FROM DATVE dv
JOIN LICHBAY lb ON dv.MaLB = lb.MaLB
WHERE lb.SoHieuCB = 'VN602'
  AND lb.GioDi = '2025-01-08 08:15:00'
  AND EXISTS (SELECT 1 FROM LOAIVE lv0 WHERE lv0.MaLB = lb.MaLB)
  AND NOT EXISTS (
      SELECT 1
      FROM LOAIVE lv
      WHERE lv.MaLB = lb.MaLB
        AND NOT EXISTS (
            SELECT 1
            FROM CTDV ct
            WHERE ct.MaDV = dv.MaDV
              AND ct.MaLV = lv.MaLV
        )
  );`,
    hint: 'Tìm lịch bay lb thỏa SoHieuCB = \'VN602\' AND GioDi = \'2025-01-08 08:15:00\', rồi kiểm tra lượt đặt vé dv không bỏ sót loại vé lv nào thuộc lb.MaLB.',
    trapWarning: 'Chú ý định dạng giờ 08:15:00 ngày 08/01/2025 (năm 2025, tháng 01, ngày 08).',
  },
  {
    id: 'CK24_D2_F',
    code: 'CK24-Đ2-1.2f',
    categoryId: 'CAT_CAPACITY',
    schemaId: 'QLVMB',
    examSource: 'Cuối kỳ HK1 (2024–2025) – Đề 2 – Câu 1.2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Đối chiếu ngưỡng: Tìm các loại vé đã được đặt hết của chuyến bay 'VN330' năm 2025",
    prompt:
      "Trong các lịch bay của chuyến bay có số hiệu 'VN330' khởi hành trong năm 2025, tìm các loại vé đã được đặt hết. Thông tin hiển thị: Mã lịch bay, thời gian khởi hành, mã loại vé.",
    starterSql: `SELECT lb.MaLB, lb.GioDi, lv.MaLV\nFROM LICHBAY lb\nJOIN LOAIVE lv ON lb.MaLB = lv.MaLB\n-- Đếm số chi tiết đặt vé hợp lệ của lv.MaLV và so sánh với lv.SLVeToiDa...\n`,
    solutionSql: `SELECT lb.MaLB, lb.GioDi, lv.MaLV
FROM LICHBAY lb
JOIN LOAIVE lv ON lb.MaLB = lv.MaLB
JOIN CTDV ct ON lv.MaLV = ct.MaLV
JOIN DATVE dv ON ct.MaDV = dv.MaDV
WHERE lb.SoHieuCB = 'VN330'
  AND YEAR(lb.GioDi) = 2025
  AND dv.TTDatVe <> N'Hủy'
  AND lv.SLVeToiDa > 0
GROUP BY lb.MaLB, lb.GioDi, lv.MaLV, lv.SLVeToiDa
HAVING COUNT(ct.MaCTDV) = lv.SLVeToiDa;`,
    hint: 'Một loại vé được đặt hết khi số lượng chi tiết đặt vé hợp lệ (COUNT(ct.MaCTDV) với dv.TTDatVe <> N\'Hủy\') bằng đúng lv.SLVeToiDa (và lv.SLVeToiDa > 0).',
    trapWarning: 'Theo tân từ, SLVeToiDa có thể bằng 0 (không mở bán hạng ghế đó). Thêm điều kiện lv.SLVeToiDa > 0 (hoặc dùng INNER JOIN CTDV) để không nhận nhầm loại vé không mở bán là "đã đặt hết"!',
  },

  // ==================== QLTHUE: CUỐI KỲ 2025-2026 - ĐỀ 1 (6 CÂU) ====================
  {
    id: 'CK25_D1_A',
    code: 'CK25-Đ1-1.2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: "Khoản thu nhập thuộc loại 'Phụ cấp chức vụ' năm 2025 (Sắp xếp 2 cột tăng dần)",
    prompt:
      "Liệt kê mã thu nhập, nội dung, ngày phát sinh thu nhập và số tiền của các khoản thu nhập thuộc loại thu nhập có tên là 'Phụ cấp chức vụ' phát sinh trong năm 2025. Sắp xếp kết quả trả về theo ngày phát sinh thu nhập và mã thu nhập tăng dần.",
    starterSql: `SELECT tn.MaTN, tn.NoiDung, tn.NgTN, tn.SoTien\nFROM THUNHAP tn\nJOIN LOAITHUNHAP ltn ON tn.MaLTN = ltn.MaLTN\n-- Lọc loại thu nhập, năm 2025 và ORDER BY NgTN ASC, MaTN ASC...\n`,
    solutionSql: `SELECT tn.MaTN, tn.NoiDung, tn.NgTN, tn.SoTien
FROM THUNHAP tn
JOIN LOAITHUNHAP ltn ON tn.MaLTN = ltn.MaLTN
WHERE ltn.TenLTN = N'Phụ cấp chức vụ'
  AND YEAR(tn.NgTN) = 2025
ORDER BY tn.NgTN ASC, tn.MaTN ASC;`,
    hint: 'Đề yêu cầu sắp xếp trên 2 cột liên tiếp: ORDER BY tn.NgTN ASC, tn.MaTN ASC.',
    trapWarning: 'Trong dữ liệu có 2 khoản Phụ cấp chức vụ phát sinh cùng ngày 2025-04-10 (TN0002 và TN0007) — nếu quên tiêu chí sắp xếp thứ 2 là MaTN ASC sẽ có thể sai thứ tự dòng!',
  },
  {
    id: 'CK25_D1_B',
    code: 'CK25-Đ1-1.2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Người phụ thuộc giảm trừ 12 tháng năm 2025 của người nộp thuế có MSTCN '07012026'",
    prompt:
      "Liệt kê mã người phụ thuộc, họ tên và quan hệ của người phụ thuộc được giảm trừ với số tháng là 12 tháng cho quyết toán thuế năm 2025 của người nộp thuế có mã số thuế cá nhân là '07012026'.",
    starterSql: `SELECT npt.MaNPT, npt.HoTen, npt.QuanHe\nFROM NGUOIPHUTHUOC npt\n-- Kết GIAMTRUNPT, QTTHUE và NGUOINOPTHUE...\n`,
    solutionSql: `SELECT npt.MaNPT, npt.HoTen, npt.QuanHe
FROM NGUOIPHUTHUOC npt
JOIN GIAMTRUNPT gt ON npt.MaNPT = gt.MaNPT
JOIN QTTHUE qt ON gt.MaQT = qt.MaQT
JOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT
WHERE gt.SoThangGT = 12
  AND qt.NamTT = 2025
  AND nnt.MSTCN = '07012026';`,
    hint: 'Kết 4 bảng NGUOIPHUTHUOC - GIAMTRUNPT - QTTHUE - NGUOINOPTHUE. Lọc SoThangGT = 12, NamTT = 2025 và MSTCN = \'07012026\'.',
    trapWarning: 'Cả NGUOIPHUTHUOC và NGUOINOPTHUE đều có cột HoTen; phải chỉ rõ npt.HoTen của người phụ thuộc!',
  },
  {
    id: 'CK25_D1_C',
    code: 'CK25-Đ1-1.2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép Hiệu: Người nộp thuế có TNCT năm 2025 > 200 triệu nhưng không có NPT nào giảm trừ 12 tháng',
    prompt:
      'Cho biết mã và họ tên người nộp thuế có tổng thu nhập chịu thuế của quyết toán thuế năm 2025 lớn hơn 200.000.000 đồng, nhưng không có bất kỳ người phụ thuộc nào được giảm trừ với số tháng là 12 tháng cho quyết toán thuế trong năm đó.',
    starterSql: `SELECT nnt.MaNNT, nnt.HoTen\nFROM NGUOINOPTHUE nnt\nJOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT\nWHERE qt.NamTT = 2025\n  AND qt.TNCT > 200000000\n  AND NOT EXISTS (\n      -- Người phụ thuộc giảm trừ 12 tháng trong quyết toán qt\n  );`,
    solutionSql: `SELECT nnt.MaNNT, nnt.HoTen
FROM NGUOINOPTHUE nnt
JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
WHERE qt.NamTT = 2025
  AND qt.TNCT > 200000000
  AND NOT EXISTS (
      SELECT 1
      FROM GIAMTRUNPT gt
      WHERE gt.MaQT = qt.MaQT
        AND gt.SoThangGT = 12
  );`,
    hint: 'NNT02 có TNCT = 260tr (> 200tr) và có người phụ thuộc giảm trừ 6 tháng (không có ai 12 tháng) nên NNT02 thỏa mãn!',
    trapWarning: 'Nếu viết LEFT JOIN GIAMTRUNPT rồi WHERE gt.MaNPT IS NULL sẽ bỏ sót NNT02 (vì NNT02 vẫn có NPT giảm trừ 6 tháng)! Phải dùng NOT EXISTS với điều kiện gt.SoThangGT = 12.',
  },
  {
    id: 'CK25_D1_D',
    code: 'CK25-Đ1-1.2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi quyết toán thuế đã hoàn thành, tính số lượng người phụ thuộc được giảm trừ',
    prompt:
      'Với mỗi quyết toán thuế có trạng thái đã hoàn thành, tính số lượng người phụ thuộc được giảm trừ của từng người nộp thuế. Thông tin hiển thị: Mã và họ tên người nộp thuế, năm tính thuế, số lượng người phụ thuộc.',
    starterSql: `SELECT nnt.MaNNT, nnt.HoTen, qt.NamTT, COUNT(gt.MaNPT) AS SoLuongNPT\nFROM QTTHUE qt\nJOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT\nLEFT JOIN GIAMTRUNPT gt ON qt.MaQT = gt.MaQT\nWHERE qt.TTQT = N'Đã hoàn thành'\nGROUP BY qt.MaQT, nnt.MaNNT, nnt.HoTen, qt.NamTT;`,
    solutionSql: `SELECT nnt.MaNNT, nnt.HoTen, qt.NamTT, COUNT(gt.MaNPT) AS SoLuongNPT
FROM QTTHUE qt
JOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT
LEFT JOIN GIAMTRUNPT gt ON qt.MaQT = gt.MaQT
WHERE qt.TTQT = N'Đã hoàn thành'
GROUP BY qt.MaQT, nnt.MaNNT, nnt.HoTen, qt.NamTT;`,
    hint: 'Dùng LEFT JOIN từ QTTHUE sang GIAMTRUNPT để quyết toán đã hoàn thành nhưng không có người phụ thuộc nào (như QT0003 của NNT03) vẫn hiển thị số lượng = 0.',
    trapWarning: 'Lọc qt.TTQT = N\'Đã hoàn thành\' ở WHERE và đếm COUNT(gt.MaNPT).',
  },
  {
    id: 'CK25_D1_E',
    code: 'CK25-Đ1-1.2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép chia: Người nộp thuế đã hoàn thành quyết toán 2025 có TẤT CẢ loại thu nhập không chịu thuế',
    prompt:
      'Tìm mã số thuế cá nhân, họ tên của người nộp thuế đã hoàn thành quyết toán thuế năm 2025 và có phát sinh thu nhập thuộc tất cả các loại thu nhập không chịu thuế trong năm đó.',
    starterSql: `SELECT nnt.MSTCN, nnt.HoTen\nFROM NGUOINOPTHUE nnt\nJOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT\nWHERE qt.NamTT = 2025\n  AND qt.TTQT = N'Đã hoàn thành'\n  AND NOT EXISTS (\n      -- Loại thu nhập ChiuThue = 0 không xuất hiện trong THUNHAP của qt\n  );`,
    solutionSql: `SELECT nnt.MSTCN, nnt.HoTen
FROM NGUOINOPTHUE nnt
JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
WHERE qt.NamTT = 2025
  AND qt.TTQT = N'Đã hoàn thành'
  AND EXISTS (SELECT 1 FROM LOAITHUNHAP WHERE ChiuThue = 0)
  AND NOT EXISTS (
      SELECT 1
      FROM LOAITHUNHAP ltn
      WHERE ltn.ChiuThue = 0
        AND NOT EXISTS (
            SELECT 1
            FROM THUNHAP tn
            WHERE tn.MaQT = qt.MaQT
              AND tn.MaLTN = ltn.MaLTN
        )
  );`,
    hint: 'Chú ý cột hiển thị đề yêu cầu là Mã số thuế cá nhân (MSTCN) và Họ tên (HoTen), KHÔNG phải MaNNT!',
    trapWarning: 'Hai bẫy lớn: (1) Xuất nhầm MaNNT thay vì MSTCN; (2) Loại thu nhập không chịu thuế là ChiuThue = 0.',
  },
  {
    id: 'CK25_D1_F',
    code: 'CK25-Đ1-1.2f',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 1 – Câu 1.2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Cực trị + Đếm lần đóng: Năm 2025, người có tổng thu nhập cao nhất và hoàn thành ngay lần đóng đầu tiên',
    prompt:
      'Trong năm tính thuế 2025, tìm người nộp thuế có tổng thu nhập cao nhất và đã hoàn thành việc quyết toán thuế ngay tại lần đóng tiền đầu tiên. Thông tin hiển thị: Mã và họ tên người nộp thuế, tổng thu nhập.',
    starterSql: `-- Tổng thu nhập của năm = TNCT + TNKCT (hoặc SUM(SoTien) trong THUNHAP)\n-- Hoàn thành ngay tại lần đóng tiền đầu tiên: TTQT = N'Đã hoàn thành' và COUNT(MaDT trong DONGTHUE) = 1\n`,
    solutionSql: `SELECT TOP 1 WITH TIES nnt.MaNNT, nnt.HoTen, (qt.TNCT + qt.TNKCT) AS TongThuNhap
FROM NGUOINOPTHUE nnt
JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
JOIN DONGTHUE dt ON qt.MaQT = dt.MaQT
WHERE qt.NamTT = 2025
  AND qt.TTQT = N'Đã hoàn thành'
GROUP BY nnt.MaNNT, nnt.HoTen, qt.MaQT, qt.TNCT, qt.TNKCT
HAVING COUNT(dt.MaDT) = 1
ORDER BY (qt.TNCT + qt.TNKCT) DESC;`,
    hint: 'Tổng thu nhập = qt.TNCT + qt.TNKCT. Điều kiện "đã hoàn thành ngay tại lần đóng tiền đầu tiên" tương đương qt.TTQT = N\'Đã hoàn thành\' kết hợp HAVING COUNT(dt.MaDT) = 1.',
    trapWarning: 'Tổng thu nhập bao gồm CẢ thu nhập chịu thuế và không chịu thuế (TNCT + TNKCT), không chỉ riêng TNCT!',
  },

  // ==================== QLTHUE: CUỐI KỲ 2025-2026 - ĐỀ 2 (6 CÂU) ====================
  {
    id: 'CK25_D2_A',
    code: 'CK25-Đ2-1.2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: 'Các lần đóng tiền của quyết toán năm 2025 đã hoàn thành (Sắp xếp ngày đóng, mã đóng tăng dần)',
    prompt:
      'Liệt kê mã đóng tiền, ngày đóng, hình thức và số tiền cho các quyết toán thuế năm 2025 có trạng thái đã hoàn thành. Sắp xếp kết quả trả về theo ngày đóng và mã đóng thuế tăng dần.',
    starterSql: `SELECT dt.MaDT, dt.NgDong, dt.HTDong, dt.SoTienDong\nFROM DONGTHUE dt\nJOIN QTTHUE qt ON dt.MaQT = qt.MaQT\n-- Lọc năm 2025, Đã hoàn thành và ORDER BY 2 cột...\n`,
    solutionSql: `SELECT dt.MaDT, dt.NgDong, dt.HTDong, dt.SoTienDong
FROM DONGTHUE dt
JOIN QTTHUE qt ON dt.MaQT = qt.MaQT
WHERE qt.NamTT = 2025
  AND qt.TTQT = N'Đã hoàn thành'
ORDER BY dt.NgDong ASC, dt.MaDT ASC;`,
    hint: 'Kết DONGTHUE và QTTHUE, lọc NamTT = 2025, TTQT = N\'Đã hoàn thành\', sắp xếp ORDER BY dt.NgDong ASC, dt.MaDT ASC.',
    trapWarning: 'Chú ý thứ tự cột xuất ra: MaDT, NgDong, HTDong, SoTienDong (hình thức đứng trước số tiền, khác thứ tự khai báo cột trong bảng DONGTHUE!).',
  },
  {
    id: 'CK25_D2_B',
    code: 'CK25-Đ2-1.2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Khoản thu nhập chịu thuế trong quyết toán đã hoàn thành của MSTCN '07012026'",
    prompt:
      "Liệt kê mã thu nhập, nội dung thu nhập và số tiền các khoản thu nhập thuộc loại thu nhập chịu thuế của các quyết toán thuế có trạng thái đã hoàn thành của người nộp thuế có mã số thuế cá nhân là '07012026'.",
    starterSql: `SELECT tn.MaTN, tn.NoiDung, tn.SoTien\nFROM THUNHAP tn\n-- Kết LOAITHUNHAP, QTTHUE, NGUOINOPTHUE...\n`,
    solutionSql: `SELECT tn.MaTN, tn.NoiDung, tn.SoTien
FROM THUNHAP tn
JOIN LOAITHUNHAP ltn ON tn.MaLTN = ltn.MaLTN
JOIN QTTHUE qt ON tn.MaQT = qt.MaQT
JOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT
WHERE ltn.ChiuThue = 1
  AND qt.TTQT = N'Đã hoàn thành'
  AND nnt.MSTCN = '07012026';`,
    hint: 'Kết 4 bảng THUNHAP - LOAITHUNHAP - QTTHUE - NGUOINOPTHUE, lọc ChiuThue = 1, TTQT = N\'Đã hoàn thành\' và MSTCN = \'07012026\'.',
    trapWarning: 'Loại thu nhập chịu thuế có giá trị ChiuThue = 1.',
  },
  {
    id: 'CK25_D2_C',
    code: 'CK25-Đ2-1.2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Quyết toán năm 2025 có khoản thu nhập 10.000.000 và đồng thời có 'Thưởng lễ tết'",
    prompt:
      "Cho biết mã quyết toán và mã người nộp thuế có phát sinh khoản thu nhập trong năm 2025 với số tiền là 10.000.000 đồng và đồng thời có phát sinh khoản thu nhập thuộc loại có tên là 'Thưởng lễ tết' trong năm đó.",
    starterSql: `-- Dùng INTERSECT giữa quyết toán có khoản thu nhập năm 2025 SoTien = 10000000 và quyết toán có khoản 'Thưởng lễ tết' năm 2025\n`,
    solutionSql: `SELECT qt.MaQT, qt.MaNNT
FROM QTTHUE qt
JOIN THUNHAP tn ON qt.MaQT = tn.MaQT
WHERE YEAR(tn.NgTN) = 2025
  AND tn.SoTien = 10000000
INTERSECT
SELECT qt.MaQT, qt.MaNNT
FROM QTTHUE qt
JOIN THUNHAP tn ON qt.MaQT = tn.MaQT
JOIN LOAITHUNHAP ltn ON tn.MaLTN = ltn.MaLTN
WHERE YEAR(tn.NgTN) = 2025
  AND ltn.TenLTN = N'Thưởng lễ tết';`,
    hint: 'Hai điều kiện có thể nằm trên 2 khoản thu nhập khác nhau trong cùng kỳ quyết toán (ví dụ QT0001 có khoản Ăn trưa 10 triệu và khoản Thưởng Tết 30 triệu) -> dùng INTERSECT!',
    trapWarning: 'Nếu bạn viết gộp chung 1 dòng WHERE tn.SoTien = 10000000 AND ltn.TenLTN = N\'Thưởng lễ tết\', bạn sẽ bỏ sót QT0001 (nơi khoản 10 triệu và khoản Thưởng lễ tết là 2 dòng khác nhau)!',
  },
  {
    id: 'CK25_D2_D',
    code: 'CK25-Đ2-1.2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi quyết toán thuế đã hoàn thành, tính tổng số tiền được giảm trừ người phụ thuộc',
    prompt:
      'Với mỗi quyết toán thuế có trạng thái đã hoàn thành, tính tổng số tiền được giảm trừ cho người phụ thuộc của từng người nộp thuế. Thông tin hiển thị: Mã và họ tên người nộp thuế, năm tính thuế, tổng số tiền được giảm trừ.',
    starterSql: `SELECT nnt.MaNNT, nnt.HoTen, qt.NamTT, ISNULL(SUM(gt.SoTienGT), 0) AS TongTienGT\nFROM QTTHUE qt\nJOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT\nLEFT JOIN GIAMTRUNPT gt ON qt.MaQT = gt.MaQT\nWHERE qt.TTQT = N'Đã hoàn thành'\nGROUP BY qt.MaQT, nnt.MaNNT, nnt.HoTen, qt.NamTT;`,
    solutionSql: `SELECT nnt.MaNNT, nnt.HoTen, qt.NamTT, ISNULL(SUM(gt.SoTienGT), 0) AS TongTienGT
FROM QTTHUE qt
JOIN NGUOINOPTHUE nnt ON qt.MaNNT = nnt.MaNNT
LEFT JOIN GIAMTRUNPT gt ON qt.MaQT = gt.MaQT
WHERE qt.TTQT = N'Đã hoàn thành'
GROUP BY qt.MaQT, nnt.MaNNT, nnt.HoTen, qt.NamTT;`,
    hint: 'Dùng LEFT JOIN kết hợp ISNULL(SUM(gt.SoTienGT), 0) để người nộp thuế không có người phụ thuộc (QT0003) hiện tổng tiền giảm trừ = 0.',
    trapWarning: 'Nếu không bọc ISNULL(..., 0), dòng của QT0003 sẽ hiện giá trị NULL thay vì 0!',
  },
  {
    id: 'CK25_D2_E',
    code: 'CK25-Đ2-1.2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép chia: Người nộp thuế chưa hoàn thành quyết toán 2025 có TẤT CẢ loại thu nhập chịu thuế',
    prompt:
      'Tìm mã số thuế cá nhân, họ tên của người nộp thuế chưa hoàn thành quyết toán năm 2025 và có phát sinh thu nhập thuộc tất cả các loại thu nhập chịu thuế trong năm đó.',
    starterSql: `SELECT nnt.MSTCN, nnt.HoTen\nFROM NGUOINOPTHUE nnt\nJOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT\nWHERE qt.NamTT = 2025\n  AND qt.TTQT = N'Chưa hoàn thành'\n  AND NOT EXISTS (\n      -- Loại thu nhập ChiuThue = 1 chưa có trong THUNHAP của qt\n  );`,
    solutionSql: `SELECT nnt.MSTCN, nnt.HoTen
FROM NGUOINOPTHUE nnt
JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
WHERE qt.NamTT = 2025
  AND qt.TTQT = N'Chưa hoàn thành'
  AND EXISTS (SELECT 1 FROM LOAITHUNHAP WHERE ChiuThue = 1)
  AND NOT EXISTS (
      SELECT 1
      FROM LOAITHUNHAP ltn
      WHERE ltn.ChiuThue = 1
        AND NOT EXISTS (
            SELECT 1
            FROM THUNHAP tn
            WHERE tn.MaQT = qt.MaQT
              AND tn.MaLTN = ltn.MaLTN
        )
  );`,
    hint: 'Đổi cả 2 điều kiện so với Đề 1: trạng thái là N\'Chưa hoàn thành\' và loại thu nhập là ChiuThue = 1.',
    trapWarning: 'Nhớ xuất cột MSTCN (Mã số thuế cá nhân) chứ không phải MaNNT.',
  },
  {
    id: 'CK25_D2_F',
    code: 'CK25-Đ2-1.2f',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLTHUE',
    examSource: 'Cuối kỳ HK1 (2025–2026) – Đề 2 – Câu 1.2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Cực trị + Đếm lần đóng: Năm 2025, người có tổng thu nhập ít nhất và hoàn thành KHÔNG phải ở lần đóng đầu tiên',
    prompt:
      'Trong năm tính thuế 2025, tìm người nộp thuế có tổng thu nhập ít nhất và đã hoàn thành việc quyết toán thuế nhưng không phải tại lần đóng tiền đầu tiên. Thông tin hiển thị: Mã và họ tên người nộp thuế, tổng thu nhập.',
    starterSql: `-- Hoàn thành nhưng không phải tại lần đóng đầu tiên: TTQT = N'Đã hoàn thành' và COUNT(MaDT) > 1\n`,
    solutionSql: `SELECT TOP 1 WITH TIES nnt.MaNNT, nnt.HoTen, (qt.TNCT + qt.TNKCT) AS TongThuNhap
FROM NGUOINOPTHUE nnt
JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
JOIN DONGTHUE dt ON qt.MaQT = dt.MaQT
WHERE qt.NamTT = 2025
  AND qt.TTQT = N'Đã hoàn thành'
  AND (qt.TNCT + qt.TNKCT) <= ALL (
      SELECT qt2.TNCT + qt2.TNKCT
      FROM QTTHUE qt2
      WHERE qt2.NamTT = 2025
  )
GROUP BY nnt.MaNNT, nnt.HoTen, qt.MaQT, qt.TNCT, qt.TNKCT
HAVING COUNT(dt.MaDT) > 1
ORDER BY (qt.TNCT + qt.TNKCT) ASC;`,
    hint: 'Trong Hidden Test, cả NNT03 và NNT05 cùng có tổng thu nhập thấp nhất năm 2025 (= 170tr), nhưng NNT05 đóng 1 lần duy nhất còn NNT03 đóng 2 lần (COUNT(dt.MaDT) > 1). Do đó chỉ NNT03 thỏa mãn cả hai vế!',
    trapWarning: '"Không phải tại lần đóng tiền đầu tiên" mà đã hoàn thành nghĩa là phải đóng từ 2 lần trở lên (COUNT(dt.MaDT) > 1).',
  },
];
