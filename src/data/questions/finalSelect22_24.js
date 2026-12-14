/**
 * 24 câu truy vấn SELECT từ Đề thi Cuối kỳ UIT (2022–2024):
 * - QLCH (Cuối kỳ HK1 2022–2023 – Đề 1 & Đề 2): 12 câu
 * - QLNCKH (Cuối kỳ HK1 2023–2024 – Đề 1 & Đề 2): 12 câu
 */

export const FINAL_SELECT_22_24_QUESTIONS = [
  // ==================== QLCH: CUỐI KỲ 2022-2023 - ĐỀ 1 (6 CÂU) ====================
  {
    id: 'CK22_D1_A',
    code: 'CK22-Đ1-2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Khách hàng sinh năm 1980–1985 mua trả góp căn hộ vào ngày 1/2/2023',
    prompt:
      "Tìm thông tin những khách hàng (MAKH, TENKH, DIACHI) có năm sinh từ 1980 đến 1985 đã mua trả góp căn hộ vào ngày '1/2/2023' (NGAYMUA).",
    starterSql: `SELECT DISTINCT kh.MAKH, kh.TENKH, kh.DIACHI\nFROM KHACHHANG kh\nJOIN TRAGOP tg ON kh.MAKH = tg.MAKH\n-- Lọc năm sinh và ngày mua...\n`,
    solutionSql: `SELECT DISTINCT kh.MAKH, kh.TENKH, kh.DIACHI
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
WHERE YEAR(kh.NGAYSINH) BETWEEN 1980 AND 1985
  AND tg.NGAYMUA = '1/2/2023';`,
    hint: 'Dùng YEAR(kh.NGAYSINH) BETWEEN 1980 AND 1985 và tg.NGAYMUA = \'1/2/2023\' (với SET DATEFORMAT DMY).',
    trapWarning: 'Dùng DISTINCT phòng trường hợp 1 khách hàng ký mua trả góp 2 căn hộ trong cùng ngày 1/2/2023.',
  },
  {
    id: 'CK22_D1_B',
    code: 'CK22-Đ1-2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: 'Khách hàng mua trả góp căn hộ diện tích > 80m² (Sắp xếp tên giảm dần)',
    prompt:
      'Liệt kê thông tin các khách hàng (TENKH, DIACHI) mua trả góp căn hộ có diện tích trên 80m². Kết quả xuất ra theo tên khách hàng có thứ tự giảm dần.',
    starterSql: `SELECT DISTINCT kh.TENKH, kh.DIACHI\nFROM KHACHHANG kh\n-- Kết TRAGOP và CANHO, lọc DIENTICH > 80, ORDER BY TENKH DESC...\n`,
    solutionSql: `SELECT DISTINCT kh.TENKH, kh.DIACHI
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
WHERE ch.DIENTICH > 80
ORDER BY kh.TENKH DESC;`,
    hint: 'Kết KHACHHANG - TRAGOP - CANHO, lọc ch.DIENTICH > 80 và ORDER BY kh.TENKH DESC.',
    trapWarning: 'Một khách hàng có thể mua nhiều căn hộ > 80m² (như KH001, KH003, KH004), nếu không có DISTINCT sẽ bị lặp tên khách hàng nhiều lần!',
  },
  {
    id: 'CK22_D1_C',
    code: 'CK22-Đ1-2c',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2c',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Thống kê số lượng căn hộ trong từng loại căn hộ',
    prompt:
      'Liệt kê mã loại căn hộ (MALCH), tên loại căn hộ (TENLCH) và số lượng căn hộ trong từng loại căn hộ.',
    starterSql: `SELECT lch.MALCH, lch.TENLCH, COUNT(ch.MACH) AS SoLuongCanHo\nFROM LOAICH lch\nLEFT JOIN CANHO ch ON lch.MALCH = ch.MALCH\nGROUP BY lch.MALCH, lch.TENLCH;`,
    solutionSql: `SELECT lch.MALCH, lch.TENLCH, COUNT(ch.MACH) AS SoLuongCanHo
FROM LOAICH lch
LEFT JOIN CANHO ch ON lch.MALCH = ch.MALCH
GROUP BY lch.MALCH, lch.TENLCH;`,
    hint: 'Dùng LEFT JOIN từ LOAICH sang CANHO và đếm COUNT(ch.MACH) để loại căn hộ chưa có căn hộ nào mở bán (như LCH05) vẫn hiển thị số lượng = 0.',
    trapWarning: 'Với LEFT JOIN, luôn viết COUNT(ch.MACH) thay vì COUNT(*). Nếu viết COUNT(*) thì dòng NULL vẫn bị đếm thành 1!',
  },
  {
    id: 'CK22_D1_D',
    code: 'CK22-Đ1-2d',
    categoryId: 'CAT_SET',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Hiệu: Khách hàng trả góp nhóm 'cao cấp' nhưng không trả góp nhóm 'trung cấp'",
    prompt:
      "Cho biết khách hàng (MAKH, TENKH) đang trả góp nhóm chung cư (NHOMCC) 'cao cấp' nhưng không trả góp nhóm chung cư 'trung cấp'.",
    starterSql: `-- Dùng EXCEPT giữa tập KH trả góp 'cao cấp' và tập KH trả góp 'trung cấp'\n`,
    solutionSql: `SELECT kh.MAKH, kh.TENKH
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
JOIN LOAICH lch ON ch.MALCH = lch.MALCH
WHERE lch.NHOMCC = N'cao cấp'
EXCEPT
SELECT kh.MAKH, kh.TENKH
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
JOIN LOAICH lch ON ch.MALCH = lch.MALCH
WHERE lch.NHOMCC = N'trung cấp';`,
    hint: 'Kết 4 bảng KHACHHANG - TRAGOP - CANHO - LOAICH, dùng toán tử EXCEPT để loại khách hàng có mua nhóm trung cấp.',
    trapWarning: 'KH002 mua cả căn hộ cao cấp lẫn studio trung cấp nên phải bị loại khỏi kết quả.',
  },
  {
    id: 'CK22_D1_E',
    code: 'CK22-Đ1-2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Khách hàng mua trả góp TẤT CẢ căn hộ 'penthouse' của nhóm 'cao cấp'",
    prompt:
      "Tìm khách hàng (TENKH) đã mua trả góp tất cả các căn hộ loại 'penthouse' của nhóm chung cư 'cao cấp'.",
    starterSql: `SELECT kh.TENKH\nFROM KHACHHANG kh\nWHERE NOT EXISTS (\n    -- Căn hộ penthouse nhóm cao cấp mà kh chưa mua trả góp\n);`,
    solutionSql: `SELECT kh.TENKH
FROM KHACHHANG kh
WHERE EXISTS (
    SELECT 1 FROM CANHO ch0 JOIN LOAICH l0 ON ch0.MALCH = l0.MALCH
    WHERE l0.TENLCH = N'penthouse' AND l0.NHOMCC = N'cao cấp'
)
AND NOT EXISTS (
    SELECT 1
    FROM CANHO ch
    JOIN LOAICH lch ON ch.MALCH = lch.MALCH
    WHERE lch.TENLCH = N'penthouse'
      AND lch.NHOMCC = N'cao cấp'
      AND NOT EXISTS (
          SELECT 1
          FROM TRAGOP tg
          WHERE tg.MAKH = kh.MAKH
            AND tg.MACH = ch.MACH
      )
);`,
    hint: 'Tập chia là các căn hộ CANHO kết với LOAICH thỏa đồng thời TENLCH = N\'penthouse\' AND NHOMCC = N\'cao cấp\'.',
    trapWarning: 'Đề chỉ yêu cầu xuất cột TENKH. Đừng quên lọc cả 2 điều kiện TENLCH và NHOMCC trên bảng LOAICH!',
  },
  {
    id: 'CK22_D1_F',
    code: 'CK22-Đ1-2f',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 1 – Câu 2f',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Năm 2022, loại căn hộ nhóm 'cao cấp' có số lượt bán trả góp nhiều hơn 10",
    prompt:
      "Trong năm 2022, loại căn hộ nào (MALCH, TENLCH) thuộc nhóm chung cư 'cao cấp' có số lượt bán trả góp nhiều hơn 10.",
    starterSql: `SELECT lch.MALCH, lch.TENLCH\nFROM LOAICH lch\n-- Kết CANHO, TRAGOP, lọc năm 2022, nhóm 'cao cấp' và HAVING COUNT > 10...\n`,
    solutionSql: `SELECT lch.MALCH, lch.TENLCH
FROM LOAICH lch
JOIN CANHO ch ON lch.MALCH = ch.MALCH
JOIN TRAGOP tg ON ch.MACH = tg.MACH
WHERE YEAR(tg.NGAYMUA) = 2022
  AND lch.NHOMCC = N'cao cấp'
GROUP BY lch.MALCH, lch.TENLCH
HAVING COUNT(tg.MATG) > 10;`,
    hint: 'Lọc YEAR(tg.NGAYMUA) = 2022 và lch.NHOMCC = N\'cao cấp\' ở WHERE, gom nhóm theo MALCH, TENLCH và lọc HAVING COUNT(tg.MATG) > 10.',
    trapWarning: 'Đếm số lượt bán trả góp là COUNT(tg.MATG) (không phải COUNT(DISTINCT ch.MACH)).',
  },

  // ==================== QLCH: CUỐI KỲ 2022-2023 - ĐỀ 2 (6 CÂU) ====================
  {
    id: 'CK22_D2_A',
    code: 'CK22-Đ2-2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Căn hộ loại 'shophouse' có giá bán từ 1.500.000 đến 2.000.000 đồng",
    prompt:
      "Tìm các căn hộ (MACH, TENCH) thuộc loại 'shophouse' (TENLCH) có giá bán (GIA) từ 1.500.000 đồng đến 2.000.000 đồng.",
    starterSql: `SELECT ch.MACH, ch.TENCH\nFROM CANHO ch\nJOIN LOAICH lch ON ch.MALCH = lch.MALCH\n-- Lọc TENLCH và GIA...\n`,
    solutionSql: `SELECT ch.MACH, ch.TENCH
FROM CANHO ch
JOIN LOAICH lch ON ch.MALCH = lch.MALCH
WHERE lch.TENLCH = N'shophouse'
  AND ch.GIA BETWEEN 1500000 AND 2000000;`,
    hint: 'Kết CANHO với LOAICH, lọc TENLCH = N\'shophouse\' và GIA BETWEEN 1500000 AND 2000000.',
    trapWarning: 'Bám sát đúng con số trong đề thi (1500000 đến 2000000), không tự ý thêm 3 số 0 thành tiền tỷ!',
  },
  {
    id: 'CK22_D2_B',
    code: 'CK22-Đ2-2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: 'Căn hộ trả góp kỳ hạn lớn hơn 120 tháng (Sắp xếp kỳ hạn giảm dần)',
    prompt:
      'Liệt kê những căn hộ (TENCH, MALCH) thực hiện trả góp trong kỳ hạn lớn hơn 120 tháng? Kết quả trả về sắp xếp theo thứ tự kỳ hạn giảm dần.',
    starterSql: `SELECT ch.TENCH, ch.MALCH\nFROM CANHO ch\n-- Kết TRAGOP và HINHTHUCTG, lọc KYHAN > 120, ORDER BY KYHAN DESC...\n`,
    solutionSql: `SELECT ch.TENCH, ch.MALCH
FROM CANHO ch
JOIN TRAGOP tg ON ch.MACH = tg.MACH
JOIN HINHTHUCTG ht ON tg.MAHT = ht.MAHT
WHERE ht.KYHAN > 120
GROUP BY ch.MACH, ch.TENCH, ch.MALCH
ORDER BY MAX(ht.KYHAN) DESC;`,
    hint: 'Kết CANHO - TRAGOP - HINHTHUCTG, lọc ht.KYHAN > 120 và sắp xếp theo kỳ hạn giảm dần.',
    trapWarning: 'Trong SQL Server, nếu bạn dùng SELECT DISTINCT TENCH, MALCH thì không thể ORDER BY ht.KYHAN (vì KYHAN không nằm trong SELECT). Dùng GROUP BY ch.MACH, ch.TENCH, ch.MALCH ORDER BY MAX(ht.KYHAN) DESC giải quyết triệt để lỗi này!',
  },
  {
    id: 'CK22_D2_C',
    code: 'CK22-Đ2-2c',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2c',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Thống kê số lượng căn hộ trả góp trong từng hình thức trả góp',
    prompt:
      'Liệt kê mã hình thức trả góp (MAHT), tên hình thức trả góp (TENHT) và số lượng căn hộ trả góp trong từng hình thức trả góp.',
    starterSql: `SELECT ht.MAHT, ht.TENHT, COUNT(tg.MACH) AS SoLuong\nFROM HINHTHUCTG ht\nLEFT JOIN TRAGOP tg ON ht.MAHT = tg.MAHT\nGROUP BY ht.MAHT, ht.TENHT;`,
    solutionSql: `SELECT ht.MAHT, ht.TENHT, COUNT(tg.MACH) AS SoLuong
FROM HINHTHUCTG ht
LEFT JOIN TRAGOP tg ON ht.MAHT = tg.MAHT
GROUP BY ht.MAHT, ht.TENHT;`,
    hint: 'Dùng LEFT JOIN từ HINHTHUCTG sang TRAGOP để hình thức chưa có lượt trả góp nào (như HT005) vẫn hiển thị với số lượng 0.',
    trapWarning: 'Nhớ dùng COUNT(tg.MACH) hoặc COUNT(tg.MATG), không dùng COUNT(*).',
  },
  {
    id: 'CK22_D2_D',
    code: 'CK22-Đ2-2d',
    categoryId: 'CAT_SET',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Khách hàng đang trả góp CẢ loại 'penthouse' và loại 'duplex'",
    prompt:
      "Cho biết khách hàng (MAKH, TENKH) đang trả góp tên loại căn hộ là (TENLCH) 'penthouse' và tên loại căn hộ là 'duplex'.",
    starterSql: `-- Dùng INTERSECT giữa tập KH trả góp 'penthouse' và tập KH trả góp 'duplex'\n`,
    solutionSql: `SELECT kh.MAKH, kh.TENKH
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
JOIN LOAICH lch ON ch.MALCH = lch.MALCH
WHERE lch.TENLCH = N'penthouse'
INTERSECT
SELECT kh.MAKH, kh.TENKH
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
JOIN LOAICH lch ON ch.MALCH = lch.MALCH
WHERE lch.TENLCH = N'duplex';`,
    hint: 'Khách hàng đồng thời mua trả góp cả hai loại căn hộ -> phép Giao INTERSECT kinh điển.',
    trapWarning: 'Không bao giờ viết WHERE TENLCH = N\'penthouse\' AND TENLCH = N\'duplex\' vì một căn hộ không thể vừa là penthouse vừa là duplex!',
  },
  {
    id: 'CK22_D2_E',
    code: 'CK22-Đ2-2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Khách hàng mua trả góp TẤT CẢ căn hộ loại 'duplex' nhóm 'cao cấp'",
    prompt:
      'Tìm khách hàng (TENKH) đã mua trả góp tất cả các căn hộ loại duplex của nhóm chung cư cao cấp.',
    starterSql: `SELECT kh.TENKH\nFROM KHACHHANG kh\nWHERE NOT EXISTS (\n    -- Căn hộ duplex nhóm cao cấp mà kh chưa mua trả góp\n);`,
    solutionSql: `SELECT kh.TENKH
FROM KHACHHANG kh
WHERE EXISTS (
    SELECT 1 FROM CANHO ch0 JOIN LOAICH l0 ON ch0.MALCH = l0.MALCH
    WHERE l0.TENLCH = N'duplex' AND l0.NHOMCC = N'cao cấp'
)
AND NOT EXISTS (
    SELECT 1
    FROM CANHO ch
    JOIN LOAICH lch ON ch.MALCH = lch.MALCH
    WHERE lch.TENLCH = N'duplex'
      AND lch.NHOMCC = N'cao cấp'
      AND NOT EXISTS (
          SELECT 1
          FROM TRAGOP tg
          WHERE tg.MAKH = kh.MAKH
            AND tg.MACH = ch.MACH
      )
);`,
    hint: 'Trong Hidden Test có thêm căn hộ Duplex Trung Cấp (LCH06); nếu bạn quên lọc lch.NHOMCC = N\'cao cấp\' ở tập chia, kết quả sẽ bị sai ngay!',
    trapWarning: 'Luôn kiểm tra đủ cả hai điều kiện của tập chia: TENLCH = N\'duplex\' AND NHOMCC = N\'cao cấp\'.',
  },
  {
    id: 'CK22_D2_F',
    code: 'CK22-Đ2-2f',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLCH',
    examSource: 'Cuối kỳ HK1 (2022–2023) – Đề 2 – Câu 2f',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Năm 2019, khách hàng có tổng tiền trả trước cho căn hộ 4 phòng > 900.000.000',
    prompt:
      'Trong năm 2019, khách hàng nào (MAKH, TENKH) có tổng tiền phải trả trước cho việc mua trả góp căn hộ 4 phòng là lớn hơn 900.000.000.',
    starterSql: `SELECT kh.MAKH, kh.TENKH\nFROM KHACHHANG kh\n-- Kết TRAGOP và CANHO, lọc năm 2019, SOPHONG = 4 và HAVING SUM(SOTIENTT) > 900000000...\n`,
    solutionSql: `SELECT kh.MAKH, kh.TENKH
FROM KHACHHANG kh
JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
JOIN CANHO ch ON tg.MACH = ch.MACH
WHERE YEAR(tg.NGAYMUA) = 2019
  AND ch.SOPHONG = 4
GROUP BY kh.MAKH, kh.TENKH
HAVING SUM(tg.SOTIENTT) > 900000000;`,
    hint: 'Một khách hàng có thể mua hai căn hộ 4 phòng trong năm 2019 (mỗi căn trả trước 500tr -> tổng 1 tỷ > 900tr), nên bắt buộc tính tổng trong HAVING SUM(tg.SOTIENTT) > 900000000!',
    trapWarning: 'Trong Hidden Test, từng giao dịch lẻ năm 2019 của KH001 đều < 900tr (550tr và 450tr), nhưng tổng SUM = 1 tỷ > 900tr. Ai viết WHERE tg.SOTIENTT > 900000000 thay vì HAVING SUM sẽ bị sai!',
  },

  // ==================== QLNCKH: CUỐI KỲ 2023-2024 - ĐỀ 1 (6 CÂU) ====================
  {
    id: 'CK23_D1_A',
    code: 'CK23-Đ1-2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: "Nhân viên thuộc phòng có nhiệm vụ 'Nghiên cứu' (Sắp xếp MaNV giảm dần)",
    prompt:
      "Liệt kê nhân viên (MaNV, HoTen) và tên phòng (TenPhong) của phòng có nhiệm vụ là 'Nghiên cứu'. Sắp xếp kết quả trả về giảm dần theo mã nhân viên.",
    starterSql: `SELECT nv.MaNV, nv.HoTen, ph.TenPhong\nFROM NHANVIEN nv\nJOIN PHONG ph ON nv.MaPhong = ph.MaPhong\n-- Lọc NhiemVu và ORDER BY MaNV DESC...\n`,
    solutionSql: `SELECT nv.MaNV, nv.HoTen, ph.TenPhong
FROM NHANVIEN nv
JOIN PHONG ph ON nv.MaPhong = ph.MaPhong
WHERE ph.NhiemVu = N'Nghiên cứu'
ORDER BY nv.MaNV DESC;`,
    hint: 'Kết NHANVIEN với PHONG qua MaPhong, lọc ph.NhiemVu = N\'Nghiên cứu\' và ORDER BY nv.MaNV DESC.',
    trapWarning: 'Chú ý chiều sắp xếp: Đề 1 yêu cầu GIẢM DẦN (DESC), còn Đề 2 yêu cầu TĂNG DẦN (ASC).',
  },
  {
    id: 'CK23_D1_B',
    code: 'CK23-Đ1-2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Nhân viên và loại đề tài tham gia năm 2023 với vai trò 'chủ nhiệm'",
    prompt:
      "Liệt kê nhân viên (MaNV, HoTen) và loại đề tài (LoaiDT) mà nhân viên đã tham gia trong năm 2023 (NgayBD) với vai trò là 'chủ nhiệm' đề tài.",
    starterSql: `SELECT DISTINCT nv.MaNV, nv.HoTen, dt.LoaiDT\nFROM NHANVIEN nv\n-- Kết THAMGIADT và DETAI...\n`,
    solutionSql: `SELECT DISTINCT nv.MaNV, nv.HoTen, dt.LoaiDT
FROM NHANVIEN nv
JOIN THAMGIADT tg ON nv.MaNV = tg.MaNV
JOIN DETAI dt ON tg.MaDT = dt.MaDT
WHERE YEAR(dt.NgayBD) = 2023
  AND tg.VaiTroDT = N'chủ nhiệm';`,
    hint: 'Kết NHANVIEN - THAMGIADT - DETAI, lọc YEAR(dt.NgayBD) = 2023 và tg.VaiTroDT = N\'chủ nhiệm\'.',
    trapWarning: 'Dùng DISTINCT vì một nhân viên có thể làm chủ nhiệm 2 đề tài cùng loại trong năm 2023.',
  },
  {
    id: 'CK23_D1_C',
    code: 'CK23-Đ1-2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Hiệu: Nhân viên đã công bố bài báo nhưng KHÔNG phải 'tác giả chính' của bất kỳ bài nào",
    prompt:
      "Cho biết các nhân viên (MaNV, HoTen) đã công bố bài báo khoa học nhưng không phải là 'tác giả chính' của bất kỳ bài báo khoa học nào.",
    starterSql: `-- Tập nhân viên có trong CONGBOBB trừ đi tập nhân viên từng có VaiTroBB = N'tác giả chính'\n`,
    solutionSql: `SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN CONGBOBB cb ON nv.MaNV = cb.MaNV
EXCEPT
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN CONGBOBB cb ON nv.MaNV = cb.MaNV
WHERE cb.VaiTroBB = N'tác giả chính';`,
    hint: 'Dùng EXCEPT giữa danh sách nhân viên đã công bố bài báo (JOIN CONGBOBB) và danh sách nhân viên có VaiTroBB = N\'tác giả chính\'.',
    trapWarning: 'Bẫy cực lớn: Nếu viết WHERE cb.VaiTroBB <> N\'tác giả chính\', thì NV01 (là tác giả chính bài BB01 nhưng là đồng tác giả bài BB04) vẫn bị lọt vào kết quả! Phải dùng EXCEPT hoặc NOT IN.',
  },
  {
    id: 'CK23_D1_D',
    code: 'CK23-Đ1-2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Liệt kê mã đề tài, tên đề tài cùng số lượng bài báo được công bố năm 2023',
    prompt:
      'Liệt kê mã đề tài, tên đề tài cùng với số lượng bài báo khoa học của các đề tài này được công bố trong năm 2023 (NgayCB).',
    starterSql: `SELECT dt.MaDT, dt.TenDT, COUNT(bb.MaBB) AS SoLuongBB\nFROM DETAI dt\nLEFT JOIN BAIBAOKH bb ON dt.MaDT = bb.MaDT AND YEAR(bb.NgayCB) = 2023\nGROUP BY dt.MaDT, dt.TenDT;`,
    solutionSql: `SELECT dt.MaDT, dt.TenDT, COUNT(bb.MaBB) AS SoLuongBB
FROM DETAI dt
LEFT JOIN BAIBAOKH bb
  ON dt.MaDT = bb.MaDT
  AND YEAR(bb.NgayCB) = 2023
GROUP BY dt.MaDT, dt.TenDT;`,
    hint: 'Dùng LEFT JOIN và đưa điều kiện YEAR(bb.NgayCB) = 2023 lên mệnh đề ON để đề tài chưa có bài báo công bố năm 2023 vẫn hiện số lượng 0.',
    trapWarning: 'Đếm COUNT(bb.MaBB), không đếm COUNT(*).',
  },
  {
    id: 'CK23_D1_E',
    code: 'CK23-Đ1-2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Nhân viên công bố TẤT CẢ bài báo trên 'tạp chí quốc tế' của đề tài 'DT01'",
    prompt:
      "Tìm nhân viên (HOTEN) đã công bố tất cả các bài báo khoa học trên 'tạp chí quốc tế' của đề tài có mã đề tài 'DT01'.",
    starterSql: `SELECT nv.HoTen\nFROM NHANVIEN nv\nWHERE NOT EXISTS (\n    -- Bài báo tạp chí quốc tế của DT01 mà nv chưa tham gia công bố\n);`,
    solutionSql: `SELECT nv.HoTen
FROM NHANVIEN nv
WHERE EXISTS (
    SELECT 1 FROM BAIBAOKH WHERE LoaiBB = N'tạp chí quốc tế' AND MaDT = 'DT01'
)
AND NOT EXISTS (
    SELECT 1
    FROM BAIBAOKH bb
    WHERE bb.LoaiBB = N'tạp chí quốc tế'
      AND bb.MaDT = 'DT01'
      AND NOT EXISTS (
          SELECT 1
          FROM CONGBOBB cb
          WHERE cb.MaNV = nv.MaNV
            AND cb.MaBB = bb.MaBB
      )
);`,
    hint: 'Tập chia là bảng BAIBAOKH lọc LoaiBB = N\'tạp chí quốc tế\' AND MaDT = \'DT01\'; bảng kết nối là CONGBOBB.',
    trapWarning: 'Đề tài DT01 còn có bài báo hội nghị trong nước (BB03) — nhớ chỉ chia trên tập bài báo có LoaiBB = N\'tạp chí quốc tế\'!',
  },
  {
    id: 'CK23_D1_F',
    code: 'CK23-Đ1-2f',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 1 – Câu 2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Cực trị theo từng nhóm: Với mỗi phòng, tìm nhân viên tham gia ít đề tài nhất',
    prompt:
      'Với mỗi phòng, tìm nhân viên (MaNV, HoTen) tham gia ít đề tài nhất.',
    starterSql: `-- Gợi ý: Dùng LEFT JOIN NHANVIEN với THAMGIADT + RANK() OVER (PARTITION BY MaPhong ORDER BY COUNT(MaDT) ASC) hoặc Subquery tương quan\n`,
    solutionSql: `SELECT MaNV, HoTen
FROM (
    SELECT nv.MaNV, nv.HoTen, nv.MaPhong,
           RANK() OVER (PARTITION BY nv.MaPhong ORDER BY COUNT(tg.MaDT) ASC) AS rnk
    FROM NHANVIEN nv
    LEFT JOIN THAMGIADT tg ON nv.MaNV = tg.MaNV
    GROUP BY nv.MaNV, nv.HoTen, nv.MaPhong
) AS ThongKe
WHERE rnk = 1;`,
    hint: 'Đây là bài cực trị THEO TỪNG PHÒNG ("Với mỗi phòng... ít nhất"). Kết hợp LEFT JOIN (để tính cả nhân viên tham gia 0 đề tài!) và hàm cửa sổ RANK() OVER (PARTITION BY nv.MaPhong ORDER BY COUNT(tg.MaDT) ASC) = 1.',
    trapWarning: 'Trong Hidden Test, phòng PH01 có nhân viên mới NV06 tham gia 0 đề tài. Nếu bạn dùng INNER JOIN thay vì LEFT JOIN, NV06 bị mất và bạn chọn nhầm người có 1 đề tài!',
  },

  // ==================== QLNCKH: CUỐI KỲ 2023-2024 - ĐỀ 2 (6 CÂU) ====================
  {
    id: 'CK23_D2_A',
    code: 'CK23-Đ2-2a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: "Nhân viên và mã đề tài tham gia với vai trò 'chủ nhiệm' (Sắp xếp MaNV tăng dần)",
    prompt:
      "Liệt kê nhân viên (MaNV, HoTen) và mã đề tài (MaDT) mà nhân viên đã tham gia với vai trò là 'chủ nhiệm' đề tài. Sắp xếp kết quả trả về tăng dần theo mã nhân viên.",
    starterSql: `SELECT nv.MaNV, nv.HoTen, tg.MaDT\nFROM NHANVIEN nv\nJOIN THAMGIADT tg ON nv.MaNV = tg.MaNV\n-- Lọc VaiTroDT và ORDER BY...\n`,
    solutionSql: `SELECT nv.MaNV, nv.HoTen, tg.MaDT
FROM NHANVIEN nv
JOIN THAMGIADT tg ON nv.MaNV = tg.MaNV
WHERE tg.VaiTroDT = N'chủ nhiệm'
ORDER BY nv.MaNV ASC;`,
    hint: 'Chỉ cần kết 2 bảng NHANVIEN và THAMGIADT (vì MaDT đã có sẵn trong THAMGIADT!), lọc VaiTroDT = N\'chủ nhiệm\' và ORDER BY nv.MaNV ASC.',
    trapWarning: 'Kiểm tra kỹ thứ tự sắp xếp ASC (tăng dần).',
  },
  {
    id: 'CK23_D2_B',
    code: 'CK23-Đ2-2b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Nhân viên và hạng bài báo công bố ở 'tạp chí quốc tế' với vai trò 'tác giả chính'",
    prompt:
      "Liệt kê nhân viên (MaNV, HoTen) và hạng bài báo (Hang) mà nhân viên đã công bố ở các 'tạp chí quốc tế' với vai trò là 'tác giả chính' bài báo.",
    starterSql: `SELECT DISTINCT nv.MaNV, nv.HoTen, bb.Hang\nFROM NHANVIEN nv\n-- Kết CONGBOBB và BAIBAOKH...\n`,
    solutionSql: `SELECT DISTINCT nv.MaNV, nv.HoTen, bb.Hang
FROM NHANVIEN nv
JOIN CONGBOBB cb ON nv.MaNV = cb.MaNV
JOIN BAIBAOKH bb ON cb.MaBB = bb.MaBB
WHERE bb.LoaiBB = N'tạp chí quốc tế'
  AND cb.VaiTroBB = N'tác giả chính';`,
    hint: 'Kết NHANVIEN - CONGBOBB - BAIBAOKH, lọc LoaiBB = N\'tạp chí quốc tế\' và VaiTroBB = N\'tác giả chính\'.',
    trapWarning: 'Dùng DISTINCT để tránh lặp dòng khi 1 nhân viên là tác giả chính của 2 bài tạp chí quốc tế cùng hạng A.',
  },
  {
    id: 'CK23_D2_C',
    code: 'CK23-Đ2-2c',
    categoryId: 'CAT_SET',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2c',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao có ràng buộc: Vừa là 'tác giả chính' 1 bài báo, vừa là 'đồng tác giả' 1 bài báo KHÁC",
    prompt:
      "Cho biết các nhân viên (MaNV, HoTen) vừa là 'tác giả chính' của một bài báo khoa học, vừa là 'đồng tác giả' của một bài báo khoa học khác.",
    starterSql: `SELECT DISTINCT nv.MaNV, nv.HoTen\nFROM NHANVIEN nv\nJOIN CONGBOBB cb1 ON nv.MaNV = cb1.MaNV\nJOIN CONGBOBB cb2 ON nv.MaNV = cb2.MaNV\n-- Kiểm tra vai trò trên cb1, cb2 và điều kiện bài báo khác nhau...\n`,
    solutionSql: `SELECT DISTINCT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN CONGBOBB cb1 ON nv.MaNV = cb1.MaNV
JOIN CONGBOBB cb2 ON nv.MaNV = cb2.MaNV
WHERE cb1.VaiTroBB = N'tác giả chính'
  AND cb2.VaiTroBB = N'đồng tác giả'
  AND cb1.MaBB <> cb2.MaBB;`,
    hint: 'Vì khóa chính của CONGBOBB là (MaNV, MaBB) nên 1 người chỉ có 1 vai trò trong 1 bài báo; tuy nhiên tự kết (Self-Join) CONGBOBB cb1, cb2 với điều kiện cb1.MaBB <> cb2.MaBB thể hiện chặt chẽ nhất yêu cầu "một bài báo khoa học khác"!',
    trapWarning: 'Nhớ thêm DISTINCT khi Self-Join vì một nhân viên có nhiều bài tác giả chính và nhiều bài đồng tác giả sẽ sinh ra tổ hợp nhiều dòng.',
  },
  {
    id: 'CK23_D2_D',
    code: 'CK23-Đ2-2d',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Liệt kê mã, tên nhân viên cùng số lượng đề tài tham gia với vai trò 'chủ nhiệm'",
    prompt:
      "Liệt kê mã nhân viên, tên nhân viên cùng với số lượng đề tài mà nhân viên đó tham gia với vai trò là 'chủ nhiệm' đề tài.",
    starterSql: `SELECT nv.MaNV, nv.HoTen, COUNT(tg.MaDT) AS SoLuongDT\nFROM NHANVIEN nv\nLEFT JOIN THAMGIADT tg ON nv.MaNV = tg.MaNV AND tg.VaiTroDT = N'chủ nhiệm'\nGROUP BY nv.MaNV, nv.HoTen;`,
    solutionSql: `SELECT nv.MaNV, nv.HoTen, COUNT(tg.MaDT) AS SoLuongDT
FROM NHANVIEN nv
LEFT JOIN THAMGIADT tg
  ON nv.MaNV = tg.MaNV
  AND tg.VaiTroDT = N'chủ nhiệm'
GROUP BY nv.MaNV, nv.HoTen;`,
    hint: 'Dùng LEFT JOIN và đặt tg.VaiTroDT = N\'chủ nhiệm\' ở mệnh đề ON để nhân viên chưa làm chủ nhiệm đề tài nào vẫn hiển thị với số lượng = 0.',
    trapWarning: 'Nếu đặt tg.VaiTroDT = N\'chủ nhiệm\' ở WHERE thì các nhân viên chỉ làm thành viên/thư ký sẽ bị loại mất khỏi danh sách thống kê!',
  },
  {
    id: 'CK23_D2_E',
    code: 'CK23-Đ2-2e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Nhân viên công bố TẤT CẢ bài báo trên 'hội nghị quốc tế' của đề tài 'DT02'",
    prompt:
      "Tìm nhân viên (HOTEN) đã công bố tất cả các bài báo khoa học trên 'hội nghị quốc tế' của đề tài có mã đề tài 'DT02'.",
    starterSql: `SELECT nv.HoTen\nFROM NHANVIEN nv\nWHERE NOT EXISTS (\n    -- Bài báo hội nghị quốc tế của DT02 mà nv chưa công bố\n);`,
    solutionSql: `SELECT nv.HoTen
FROM NHANVIEN nv
WHERE EXISTS (
    SELECT 1 FROM BAIBAOKH WHERE LoaiBB = N'hội nghị quốc tế' AND MaDT = 'DT02'
)
AND NOT EXISTS (
    SELECT 1
    FROM BAIBAOKH bb
    WHERE bb.LoaiBB = N'hội nghị quốc tế'
      AND bb.MaDT = 'DT02'
      AND NOT EXISTS (
          SELECT 1
          FROM CONGBOBB cb
          WHERE cb.MaNV = nv.MaNV
            AND cb.MaBB = bb.MaBB
      )
);`,
    hint: 'Tương tự Đề 1 nhưng đổi điều kiện tập chia thành LoaiBB = N\'hội nghị quốc tế\' AND MaDT = \'DT02\'.',
    trapWarning: 'Chỉ xuất duy nhất cột HoTen theo đúng yêu cầu đề bài.',
  },
  {
    id: 'CK23_D2_F',
    code: 'CK23-Đ2-2f',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLNCKH',
    examSource: 'Cuối kỳ HK1 (2023–2024) – Đề 2 – Câu 2f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Cực trị theo từng nhóm: Với mỗi phòng, tìm nhân viên công bố ít bài báo khoa học nhất',
    prompt:
      'Với mỗi phòng, tìm nhân viên (MaNV, HoTen) công bố ít bài báo khoa học nhất.',
    starterSql: `-- Dùng LEFT JOIN NHANVIEN với CONGBOBB + RANK() OVER (PARTITION BY MaPhong ORDER BY COUNT(MaBB) ASC)\n`,
    solutionSql: `SELECT MaNV, HoTen
FROM (
    SELECT nv.MaNV, nv.HoTen, nv.MaPhong,
           RANK() OVER (PARTITION BY nv.MaPhong ORDER BY COUNT(cb.MaBB) ASC) AS rnk
    FROM NHANVIEN nv
    LEFT JOIN CONGBOBB cb ON nv.MaNV = cb.MaNV
    GROUP BY nv.MaNV, nv.HoTen, nv.MaPhong
) AS ThongKe
WHERE rnk = 1;`,
    hint: 'Kết NHANVIEN LEFT JOIN CONGBOBB, phân vùng theo MaPhong và xếp hạng tăng dần theo COUNT(cb.MaBB).',
    trapWarning: 'Nhớ dùng RANK() (hoặc <= ALL trong subquery tương quan theo MaPhong), không dùng ROW_NUMBER() vì nếu 1 phòng có 2 người cùng ít nhất phải lấy cả hai!',
  },
];
