/**
 * Toàn bộ 36 câu truy vấn SELECT của các Đề thi Thực hành UIT:
 * - QLCS (HK1 2023-2024 - Đề 2): 6 câu (3a -> 3f)
 * - QLPT (HK1 2024-2025 - Đề 101, 102, 201, 202): 20 câu (5 câu x 4 đề)
 * - QLKB (HK1 2024-2025 - Đề 301, 302): 10 câu (5 câu x 2 đề)
 */

export const PRACTICAL_SELECT_QUESTIONS = [
  // ==================== QLCS: ĐỀ THỰC HÀNH 2023-2024 (6 CÂU) ====================
  {
    id: 'SEL_QLCS_3A',
    code: 'TH23-Đ2-C3a',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3a',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: true,
    title: 'Bài hát của Trịnh Công Sơn biểu diễn đêm 26/09/2021 (Sắp xếp tăng dần)',
    prompt:
      "Liệt kê các bài hát (MaBH, TenBH) do nhạc sĩ 'Trịnh Công Sơn' sáng tác được biểu diễn trong đêm nhạc ngày '26/09/2021'. Kết quả xuất ra theo tên bài hát có thứ tự tăng dần.",
    starterSql: `SELECT DISTINCT bh.MaBH, bh.TenBH\nFROM BAIHAT bh\n-- Hoàn thiện câu truy vấn...\n`,
    solutionSql: `SELECT DISTINCT bh.MaBH, bh.TenBH
FROM BAIHAT bh
JOIN TACGIA tg ON bh.MaTG = tg.MaTG
JOIN LICHDIEN ld ON bh.MaBH = ld.MaBH
WHERE tg.HoTen = N'Trịnh Công Sơn'
  AND ld.NgayDien = '26/09/2021'
ORDER BY bh.TenBH ASC;`,
    hint: 'Kết 3 bảng BAIHAT, TACGIA, LICHDIEN. Dùng DISTINCT vì trong 1 đêm nhạc một bài hát có thể được nhiều ca sĩ cùng trình bày.',
    trapWarning: 'Trong đêm 26/09/2021, bài "Một cõi đi về" được cả Hồng Nhung và Khánh Ly trình diễn. Nếu quên DISTINCT bài hát sẽ bị lặp 2 dòng!',
  },
  {
    id: 'SEL_QLCS_3B',
    code: 'TH23-Đ2-C3b',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3b',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Tìm tác giả bài 'Nối vòng tay lớn' do ca sĩ 'Tạ Minh Tâm' hát ngày 26/09/2021",
    prompt:
      "Tìm tác giả (MaTG, HoTen) đã sáng tác bài hát 'Nối vòng tay lớn' được ca sĩ 'Tạ Minh Tâm' trình bày trong đêm nhạc ngày '26/09/2021'.",
    starterSql: `SELECT DISTINCT tg.MaTG, tg.HoTen\nFROM TACGIA tg\n-- Kết với BAIHAT, LICHDIEN, CASI...\n`,
    solutionSql: `SELECT DISTINCT tg.MaTG, tg.HoTen
FROM TACGIA tg
JOIN BAIHAT bh ON tg.MaTG = bh.MaTG
JOIN LICHDIEN ld ON bh.MaBH = ld.MaBH
JOIN CASI cs ON ld.MaCS = cs.MaCS
WHERE bh.TenBH = N'Nối vòng tay lớn'
  AND cs.HoTen = N'Tạ Minh Tâm'
  AND ld.NgayDien = '26/09/2021';`,
    hint: 'Kết cả 4 bảng TACGIA - BAIHAT - LICHDIEN - CASI và lọc đồng thời 3 điều kiện ở WHERE.',
    trapWarning: 'Cả bảng TACGIA và CASI đều có cột tên là HoTen, bắt buộc phải đặt bí danh bảng (tg.HoTen, cs.HoTen) rõ ràng.',
  },
  {
    id: 'SEL_QLCS_3C',
    code: 'TH23-Đ2-C3c',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3c',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Thống kê số bài hát trình bày của từng ca sĩ trong đêm nhạc 26/09/2021',
    prompt:
      "Thống kê số lượng bài hát trình bày của từng ca sĩ trong đêm nhạc ngày '26/09/2021'. Thông tin thống kê gồm: mã ca sĩ, tên ca sĩ và số lượng bài hát trình bày.",
    starterSql: `SELECT cs.MaCS, cs.HoTen, COUNT(ld.MaBH) AS SoLuongBaiHat\nFROM CASI cs\n-- Kết bảng LICHDIEN và GROUP BY...\n`,
    solutionSql: `SELECT cs.MaCS, cs.HoTen, COUNT(ld.MaBH) AS SoLuongBaiHat
FROM CASI cs
JOIN LICHDIEN ld ON cs.MaCS = ld.MaCS
WHERE ld.NgayDien = '26/09/2021'
GROUP BY cs.MaCS, cs.HoTen;`,
    hint: 'Lọc các lượt diễn trong ngày 26/09/2021 và GROUP BY theo cs.MaCS, cs.HoTen.',
    trapWarning: 'Khi SELECT cả MaCS và HoTen thì mệnh đề GROUP BY bắt buộc phải liệt kê đủ cả hai cột cs.MaCS, cs.HoTen.',
  },
  {
    id: 'SEL_QLCS_3D',
    code: 'TH23-Đ2-C3d',
    categoryId: 'CAT_SET',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3d',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Ca sĩ hát nhạc 'Văn Cao' nhưng không hát nhạc 'Hoàng Quý' tại Mỹ Đình (22/12/2023)",
    prompt:
      "Liệt kê ca sĩ (HoTen) trong đêm nhạc ngày '22/12/2023' tại 'sân vận động Mỹ Đình Hà Nội' (TenSK) đã trình diễn bài hát của nhạc sĩ 'Văn Cao' nhưng không trình diễn bài hát của nhạc sĩ 'Hoàng Quý'.",
    starterSql: `-- Gợi ý: Dùng phép trừ tập hợp EXCEPT hoặc NOT IN / NOT EXISTS\n`,
    solutionSql: `SELECT DISTINCT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON cs.MaCS = ld.MaCS
JOIN BAIHAT bh ON ld.MaBH = bh.MaBH
JOIN TACGIA tg ON bh.MaTG = tg.MaTG
WHERE ld.NgayDien = '22/12/2023'
  AND ld.TenSK = N'sân vận động Mỹ Đình Hà Nội'
  AND tg.HoTen = N'Văn Cao'
  AND cs.MaCS NOT IN (
      SELECT ld2.MaCS
      FROM LICHDIEN ld2
      JOIN BAIHAT bh2 ON ld2.MaBH = bh2.MaBH
      JOIN TACGIA tg2 ON bh2.MaTG = tg2.MaTG
      WHERE ld2.NgayDien = '22/12/2023'
        AND ld2.TenSK = N'sân vận động Mỹ Đình Hà Nội'
        AND tg2.HoTen = N'Hoàng Quý'
  );`,
    hint: 'Tìm tập MaCS hát nhạc Văn Cao trong đêm 22/12/2023 tại sân vận động Mỹ Đình Hà Nội, trừ đi tập MaCS hát nhạc Hoàng Quý trong cùng đêm diễn và sân khấu đó.',
    trapWarning: 'Nếu trừ trực tiếp trên cột HoTen bằng EXCEPT cần chú ý trường hợp 2 ca sĩ trùng tên; an toàn nhất là lọc trừ theo khóa chính MaCS (NOT IN / NOT EXISTS) hoặc SELECT MaCS, HoTen ở CTE trước.',
  },
  {
    id: 'SEL_QLCS_3E',
    code: 'TH23-Đ2-C3e',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3e',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Ca sĩ đã hát TẤT CẢ bài hát của 'Trịnh Công Sơn' sáng tác sau năm 1990",
    prompt:
      "Tìm ca sĩ (HoTen) đã hát tất cả các bài hát do nhạc sĩ 'Trịnh Công Sơn' sáng tác sau năm 1990.",
    starterSql: `SELECT cs.HoTen\nFROM CASI cs\nWHERE NOT EXISTS (\n    -- Tìm bài hát của Trịnh Công Sơn sau 1990 mà ca sĩ cs chưa từng hát\n);`,
    solutionSql: `SELECT cs.HoTen
FROM CASI cs
WHERE EXISTS (
    SELECT 1 FROM BAIHAT bh0 JOIN TACGIA tg0 ON bh0.MaTG = tg0.MaTG
    WHERE tg0.HoTen = N'Trịnh Công Sơn' AND YEAR(bh0.NgayST) > 1990
)
AND NOT EXISTS (
    SELECT 1
    FROM BAIHAT bh
    JOIN TACGIA tg ON bh.MaTG = tg.MaTG
    WHERE tg.HoTen = N'Trịnh Công Sơn'
      AND YEAR(bh.NgayST) > 1990
      AND NOT EXISTS (
          SELECT 1
          FROM LICHDIEN ld
          WHERE ld.MaCS = cs.MaCS
            AND ld.MaBH = bh.MaBH
      )
);`,
    hint: 'Dùng NOT EXISTS kép hoặc GROUP BY cs.MaCS, cs.HoTen HAVING COUNT(DISTINCT ld.MaBH) = (tổng số bài Trịnh Công Sơn sáng tác có YEAR(NgayST) > 1990).',
    trapWarning: 'Một ca sĩ có thể hát cùng 1 bài hát ở nhiều ngày diễn khác nhau! Nếu giải bằng GROUP BY + HAVING thì BẮT BUỘC phải đếm COUNT(DISTINCT ld.MaBH), nếu viết COUNT(*) sẽ sai ngay.',
  },
  {
    id: 'SEL_QLCS_3F',
    code: 'TH23-Đ2-C3f',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLCS',
    examSource: 'Thực hành HK1 (2023–2024) – Đề 2 – Câu 3f',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Cực trị: Ca sĩ hát nhiều bài hát nhất của nhạc sĩ 'Trịnh Công Sơn'",
    prompt:
      "Tìm ca sĩ (MaCS, HoTen) đã hát nhiều bài hát nhất của nhạc sĩ 'Trịnh Công Sơn'. (Lưu ý: đề gốc in nhầm MaTG, hãy xuất MaCS, HoTen của ca sĩ).",
    starterSql: `SELECT TOP 1 WITH TIES cs.MaCS, cs.HoTen\nFROM CASI cs\n-- Kết bảng và sắp xếp theo số lượng bài hát giảm dần...\n`,
    solutionSql: `SELECT TOP 1 WITH TIES cs.MaCS, cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON cs.MaCS = ld.MaCS
JOIN BAIHAT bh ON ld.MaBH = bh.MaBH
JOIN TACGIA tg ON bh.MaTG = tg.MaTG
WHERE tg.HoTen = N'Trịnh Công Sơn'
GROUP BY cs.MaCS, cs.HoTen
ORDER BY COUNT(DISTINCT ld.MaBH) DESC;`,
    hint: 'Sử dụng TOP 1 WITH TIES ... ORDER BY COUNT(DISTINCT ld.MaBH) DESC hoặc HAVING COUNT(DISTINCT ld.MaBH) >= ALL (...).',
    trapWarning: 'Nếu có 2 ca sĩ cùng hát số lượng bài nhiều nhất bằng nhau (đồng hạng), dùng TOP 1 (thiếu WITH TIES) hoặc LIMIT 1 sẽ bị thiếu nghiệm!',
  },

  // ==================== QLPT: ĐỀ 101 (5 CÂU) ====================
  {
    id: 'SEL_101_31',
    code: 'TH24-101-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phòng trọ giá trên 5,000,000 VNĐ và cư dân ký hợp đồng năm 2024',
    prompt:
      'Liệt kê thông tin các phòng trọ (mã, tên phòng) có giá thuê trên 5,000,000 VNĐ cùng với thông tin cư dân (mã, họ tên) đã ký hợp đồng thuê các phòng đó trong năm 2024.',
    starterSql: `SELECT DISTINCT pt.MaPT, pt.TenPT, cd.MaCD, cd.HoTen\nFROM PHONGTRO pt\n-- Kết HOPDONG và CUDAN...\n`,
    solutionSql: `SELECT DISTINCT pt.MaPT, pt.TenPT, cd.MaCD, cd.HoTen
FROM PHONGTRO pt
JOIN HOPDONG hd ON pt.MaPT = hd.MaPT
JOIN CUDAN cd ON hd.MaCD = cd.MaCD
WHERE pt.GiaPT > 5000000
  AND YEAR(hd.NgayKy) = 2024;`,
    hint: 'Kết PHONGTRO - HOPDONG - CUDAN, lọc GiaPT > 5000000 và YEAR(NgayKy) = 2024.',
    trapWarning: '"Trên 5,000,000" là > 5000000 (không có dấu =). Đúng thứ tự 4 cột: MaPT, TenPT, MaCD, HoTen.',
  },
  {
    id: 'SEL_101_32',
    code: 'TH24-101-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Dịch vụ được thanh toán trong CẢ tháng 11 và tháng 12/2024 của HĐ 'HD002'",
    prompt:
      "Liệt kê các dịch vụ (mã, tên dịch vụ) đã được thanh toán trong các phiếu tính tiền của cả hai tháng 11 và tháng 12 năm 2024 cho hợp đồng có mã 'HD002'.",
    starterSql: `-- Dùng INTERSECT giữa truy vấn tháng 11/2024 và tháng 12/2024\n`,
    solutionSql: `SELECT dv.MaDV, dv.TenDV
FROM DICHVU dv
JOIN CHITIETTTDV ct ON dv.MaDV = ct.MADV
JOIN PHIEUTINHTIEN ptt ON ct.MaPTT = ptt.MaPTT
WHERE ptt.MaHD = 'HD002'
  AND ptt.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(ptt.NgayTinhTien) = 2024
  AND MONTH(ptt.NgayTinhTien) = 11
INTERSECT
SELECT dv.MaDV, dv.TenDV
FROM DICHVU dv
JOIN CHITIETTTDV ct ON dv.MaDV = ct.MADV
JOIN PHIEUTINHTIEN ptt ON ct.MaPTT = ptt.MaPTT
WHERE ptt.MaHD = 'HD002'
  AND ptt.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(ptt.NgayTinhTien) = 2024
  AND MONTH(ptt.NgayTinhTien) = 12;`,
    hint: 'Viết 2 câu SELECT lấy (MaDV, TenDV) của tháng 11 và tháng 12 rồi nối bằng INTERSECT. Nhớ điều kiện TinhTrangTT = N\'Đã thanh toán\'.',
    trapWarning: 'Đừng quên điều kiện "đã được thanh toán" (TinhTrangTT = N\'Đã thanh toán\'), và tuyệt đối không viết MONTH(...) = 11 AND MONTH(...) = 12 trong cùng một WHERE!',
  },
  {
    id: 'SEL_101_33',
    code: 'TH24-101-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép chia: Phiếu tính tiền năm 2024 sử dụng TẤT CẢ dịch vụ có đơn giá <= 150,000',
    prompt:
      'Tìm thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) trong năm 2024 và đã sử dụng tất cả các dịch vụ có đơn giá từ 150,000 VNĐ trở xuống.',
    starterSql: `SELECT ptt.MaPTT, ptt.MaHD\nFROM PHIEUTINHTIEN ptt\nWHERE YEAR(ptt.NgayTinhTien) = 2024\n  AND NOT EXISTS (\n      -- Dịch vụ có DonGia <= 150000 mà ptt chưa sử dụng\n  );`,
    solutionSql: `SELECT ptt.MaPTT, ptt.MaHD
FROM PHIEUTINHTIEN ptt
WHERE YEAR(ptt.NgayTinhTien) = 2024
  AND EXISTS (SELECT 1 FROM DICHVU WHERE DonGia <= 150000)
  AND NOT EXISTS (
      SELECT 1
      FROM DICHVU dv
      WHERE dv.DonGia <= 150000
        AND NOT EXISTS (
            SELECT 1
            FROM CHITIETTTDV ct
            WHERE ct.MaPTT = ptt.MaPTT
              AND ct.MADV = dv.MaDV
        )
  );`,
    hint: 'Tập bị chia là PHIEUTINHTIEN lọc YEAR(NgayTinhTien) = 2024; tập chia là DICHVU lọc DonGia <= 150000; bảng trung gian là CHITIETTTDV.',
    trapWarning: '"Từ 150,000 trở xuống" là DonGia <= 150000. Nếu dùng GROUP BY + HAVING COUNT, nhớ chỉ lọc các dịch vụ có DonGia <= 150000 trước khi đếm!',
  },
  {
    id: 'SEL_101_34',
    code: 'TH24-101-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Với mỗi hợp đồng, đếm số phiếu tính tiền đã thanh toán bằng 'Chuyển khoản' năm 2024",
    prompt:
      "Với mỗi hợp đồng, hãy cho biết số lượng phiếu tính tiền đã được thanh toán bằng phương thức 'Chuyển khoản' trong năm 2024. Thông tin hiển thị: Mã hợp đồng, mã cư dân, số lượng.",
    starterSql: `SELECT hd.MaHD, hd.MaCD, COUNT(ptt.MaPTT) AS SoLuong\nFROM HOPDONG hd\nLEFT JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD\n    -- Đặt điều kiện lọc của ptt ngay tại mệnh đề ON!\n`,
    solutionSql: `SELECT hd.MaHD, hd.MaCD, COUNT(ptt.MaPTT) AS SoLuong
FROM HOPDONG hd
LEFT JOIN PHIEUTINHTIEN ptt
  ON hd.MaHD = ptt.MaHD
  AND ptt.TinhTrangTT = N'Đã thanh toán'
  AND ptt.PhuongThucTT = N'Chuyển khoản'
  AND YEAR(ptt.NgayTinhTien) = 2024
GROUP BY hd.MaHD, hd.MaCD;`,
    hint: 'Từ khóa "Với mỗi hợp đồng" yêu cầu hiển thị TẤT CẢ hợp đồng trong bảng HOPDONG (hợp đồng không có phiếu thỏa mãn phải hiện số lượng = 0).',
    trapWarning: 'Bẫy mất điểm kinh điển: Nếu bạn dùng LEFT JOIN nhưng lại đặt điều kiện ptt.PhuongThucTT = N\'Chuyển khoản\' ở mệnh đề WHERE, các dòng NULL sẽ bị lọc mất, biến LEFT JOIN thành INNER JOIN!',
  },
  {
    id: 'SEL_101_35',
    code: 'TH24-101-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 101 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Lồng 2 tầng: Trong các cư dân ký HĐ nhiều nhất, tìm người đã thanh toán > 15,000,000 năm 2024',
    prompt:
      'Trong các cư dân có số lần ký hợp đồng nhiều nhất, tìm cư dân (mã, họ tên) có tổng số tiền đã thanh toán trong năm 2024 nhiều hơn 15,000,000 VNĐ.',
    starterSql: `-- Bước 1: Tìm tập MaCD có số lần ký hợp đồng nhiều nhất (TOP 1 WITH TIES hoặc >= ALL)\n-- Bước 2: Trong tập đó, lọc cư dân có SUM(TongTienTT) năm 2024 (Đã thanh toán) > 15000000\n`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen
FROM CUDAN cd
JOIN HOPDONG hd ON cd.MaCD = hd.MaCD
JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD
WHERE ptt.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(ptt.NgayTinhTien) = 2024
  AND cd.MaCD IN (
      SELECT TOP 1 WITH TIES MaCD
      FROM HOPDONG
      GROUP BY MaCD
      ORDER BY COUNT(MaHD) DESC
  )
GROUP BY cd.MaCD, cd.HoTen
HAVING SUM(ptt.TongTienTT) > 15000000;`,
    hint: 'Tách thành 2 tầng độc lập: Subquery tìm các MaCD có COUNT(MaHD) lớn nhất; truy vấn ngoài tính SUM(ptt.TongTienTT) của các phiếu Đã thanh toán năm 2024 và lọc HAVING > 15000000.',
    trapWarning: 'Không gộp chung JOIN giữa HOPDONG và PHIEUTINHTIEN khi đếm số hợp đồng, vì 1 hợp đồng có nhiều phiếu tính tiền sẽ làm số lần ký hợp đồng bị nhân bản sai!',
  },

  // ==================== QLPT: ĐỀ 102 (5 CÂU) ====================
  {
    id: 'SEL_102_31',
    code: 'TH24-102-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Cư dân và phòng trọ ký hợp đồng trạng thái 'Đã hết hạn' trong năm 2024",
    prompt:
      "Liệt kê thông tin các cư dân (mã, họ tên) cùng thông tin phòng trọ (mã, tên phòng) mà cư dân đó đã ký hợp đồng với trạng thái hợp đồng 'Đã hết hạn' trong năm 2024.",
    starterSql: `SELECT DISTINCT cd.MaCD, cd.HoTen, pt.MaPT, pt.TenPT\nFROM CUDAN cd\n-- Kết HOPDONG và PHONGTRO...\n`,
    solutionSql: `SELECT DISTINCT cd.MaCD, cd.HoTen, pt.MaPT, pt.TenPT
FROM CUDAN cd
JOIN HOPDONG hd ON cd.MaCD = hd.MaCD
JOIN PHONGTRO pt ON hd.MaPT = pt.MaPT
WHERE hd.TrangThaiHD = N'Đã hết hạn'
  AND YEAR(hd.NgayKy) = 2024;`,
    hint: 'Chú ý thứ tự cột xuất ra ở Đề 102 là Cư dân trước (MaCD, HoTen), Phòng trọ sau (MaPT, TenPT) — ngược với Đề 101!',
    trapWarning: '"Đã ký hợp đồng ... trong năm 2024" là lọc YEAR(hd.NgayKy) = 2024 (không phải NgayHetHan).',
  },
  {
    id: 'SEL_102_32',
    code: 'TH24-102-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép Hiệu: Hợp đồng đã thanh toán PTT năm 2024 nhưng không dùng dịch vụ nào chỉ số >= 5',
    prompt:
      'Tìm các hợp đồng (mã hợp đồng, mã phòng trọ) đã thanh toán các phiếu tính tiền trong năm 2024 nhưng không sử dụng dịch vụ nào có chỉ số từ 5 trở lên trong những chi tiết của phiếu tính tiền đó.',
    starterSql: `SELECT DISTINCT hd.MaHD, hd.MaPT\nFROM HOPDONG hd\nJOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD\n-- Lọc năm 2024, Đã thanh toán và loại trừ ChiSoDV >= 5...\n`,
    solutionSql: `SELECT DISTINCT hd.MaHD, hd.MaPT
FROM HOPDONG hd
JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD
WHERE YEAR(ptt.NgayTinhTien) = 2024
  AND ptt.TinhTrangTT = N'Đã thanh toán'
  AND NOT EXISTS (
      SELECT 1
      FROM PHIEUTINHTIEN ptt2
      JOIN CHITIETTTDV ct ON ptt2.MaPTT = ct.MaPTT
      WHERE ptt2.MaHD = hd.MaHD
        AND YEAR(ptt2.NgayTinhTien) = 2024
        AND ptt2.TinhTrangTT = N'Đã thanh toán'
        AND ct.ChiSoDV >= 5
  );`,
    hint: 'Dùng EXCEPT hoặc NOT EXISTS để loại bỏ những hợp đồng có bất kỳ chi tiết dịch vụ nào mang ChiSoDV >= 5 trong các phiếu đã thanh toán năm 2024.',
    trapWarning: 'Nếu bạn viết JOIN CHITIETTTDV rồi WHERE ct.ChiSoDV < 5, hợp đồng có 1 dịch vụ chỉ số 50 (Điện) và 1 dịch vụ chỉ số 1 (Internet) vẫn lọt vào kết quả vì dòng Internet có chỉ số < 5!',
  },
  {
    id: 'SEL_102_33',
    code: 'TH24-102-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Phép chia: Dịch vụ đơn giá > 10,000 có trong TẤT CẢ phiếu tính tiền ngày 15/12/2024',
    prompt:
      'Tìm thông tin các dịch vụ (mã, tên dịch vụ) có đơn giá trên 10,000 VNĐ và có trong chi tiết của tất cả các phiếu tính tiền ngày 15/12/2024.',
    starterSql: `SELECT dv.MaDV, dv.TenDV\nFROM DICHVU dv\nWHERE dv.DonGia > 10000\n  AND NOT EXISTS (\n      -- Phiếu tính tiền ngày 15/12/2024 không chứa dịch vụ dv\n  );`,
    solutionSql: `SELECT dv.MaDV, dv.TenDV
FROM DICHVU dv
WHERE dv.DonGia > 10000
  AND EXISTS (SELECT 1 FROM PHIEUTINHTIEN WHERE NgayTinhTien = '15/12/2024')
  AND NOT EXISTS (
      SELECT 1
      FROM PHIEUTINHTIEN ptt
      WHERE ptt.NgayTinhTien = '15/12/2024'
        AND NOT EXISTS (
            SELECT 1
            FROM CHITIETTTDV ct
            WHERE ct.MaPTT = ptt.MaPTT
              AND ct.MADV = dv.MaDV
        )
  );`,
    hint: 'Xác định đúng vai trò phép chia: ở câu này DICHVU (DonGia > 10000) là TẬP BỊ CHIA, còn PHIEUTINHTIEN (NgayTinhTien = \'15/12/2024\') là TẬP CHIA!',
    trapWarning: 'Đảo ngược vai trò với Đề 101! Nhiều bạn quen tay lấy PHIEUTINHTIEN chia DICHVU nên viết ngược thứ tự NOT EXISTS.',
  },
  {
    id: 'SEL_102_34',
    code: 'TH24-102-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi hợp đồng đã hết hạn, đếm số lượng phiếu tính tiền năm 2024 đã thanh toán',
    prompt:
      'Với mỗi hợp đồng đã hết hạn, hãy cho biết số lượng phiếu tính tiền trong năm 2024 đã được thanh toán. Thông tin hiển thị: Mã hợp đồng, mã cư dân, số lượng.',
    starterSql: `SELECT hd.MaHD, hd.MaCD, COUNT(ptt.MaPTT) AS SoLuong\nFROM HOPDONG hd\nLEFT JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD\n    -- Điều kiện của ptt ở ON, điều kiện của hd ở WHERE!\n`,
    solutionSql: `SELECT hd.MaHD, hd.MaCD, COUNT(ptt.MaPTT) AS SoLuong
FROM HOPDONG hd
LEFT JOIN PHIEUTINHTIEN ptt
  ON hd.MaHD = ptt.MaHD
  AND YEAR(ptt.NgayTinhTien) = 2024
  AND ptt.TinhTrangTT = N'Đã thanh toán'
WHERE hd.TrangThaiHD = N'Đã hết hạn'
GROUP BY hd.MaHD, hd.MaCD;`,
    hint: 'Quy tắc vàng cho câu "Với mỗi X [điều kiện X], đếm Y [điều kiện Y]": Đặt điều kiện của X (hd.TrangThaiHD = N\'Đã hết hạn\') ở WHERE, và đặt điều kiện của Y (năm 2024, Đã thanh toán) ở mệnh đề ON của LEFT JOIN.',
    trapWarning: 'Nếu đặt hd.TrangThaiHD = N\'Đã hết hạn\' vào ON thay vì WHERE, các hợp đồng Đang thuê cũng sẽ xuất hiện với số lượng 0 (sai phạm vi "Với mỗi hợp đồng đã hết hạn").',
  },
  {
    id: 'SEL_102_35',
    code: 'TH24-102-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 102 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Lồng 2 tầng: Trong các cư dân ký HĐ ít nhất, tìm người đã thanh toán > 5,000,000 năm 2024',
    prompt:
      'Trong các cư dân có số lần ký hợp đồng ít nhất, tìm cư dân (mã, họ tên) có tổng số tiền đã thanh toán trong năm 2024 nhiều hơn 5,000,000 VNĐ.',
    starterSql: `-- Tìm tập cư dân có số lần ký hợp đồng ít nhất, sau đó lọc tổng tiền đã thanh toán năm 2024 > 5000000\n`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen
FROM CUDAN cd
JOIN HOPDONG hd ON cd.MaCD = hd.MaCD
JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD
WHERE ptt.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(ptt.NgayTinhTien) = 2024
  AND cd.MaCD IN (
      SELECT TOP 1 WITH TIES c2.MaCD
      FROM CUDAN c2
      LEFT JOIN HOPDONG h2 ON c2.MaCD = h2.MaCD
      GROUP BY c2.MaCD
      ORDER BY COUNT(h2.MaHD) ASC
  )
GROUP BY cd.MaCD, cd.HoTen
HAVING SUM(ptt.TongTienTT) > 5000000;`,
    hint: 'Tìm tập MaCD có số hợp đồng ít nhất (ORDER BY COUNT(MaHD) ASC với TOP 1 WITH TIES hoặc <= ALL), rồi lọc tổng TongTienTT đã thanh toán trong năm 2024 > 5000000.',
    trapWarning: 'Khi tìm cực tiểu (ít nhất), nhớ sắp xếp ASC (tăng dần) thay vì DESC!',
  },

  // ==================== QLPT: ĐỀ 201 (5 CÂU) ====================
  {
    id: 'SEL_201_31',
    code: 'TH24-201-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phiếu tính tiền năm 2024 kèm chi tiết sử dụng dịch vụ 'Điện'",
    prompt:
      "Liệt kê thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) trong năm 2024 cùng với thông tin chi tiết của dịch vụ (chỉ số, thành tiền) đã sử dụng có tên là 'Điện'.",
    starterSql: `SELECT ptt.MaPTT, ptt.MaHD, ct.ChiSoDV, ct.ThanhTien\nFROM PHIEUTINHTIEN ptt\n-- Kết CHITIETTTDV và DICHVU...\n`,
    solutionSql: `SELECT ptt.MaPTT, ptt.MaHD, ct.ChiSoDV, ct.ThanhTien
FROM PHIEUTINHTIEN ptt
JOIN CHITIETTTDV ct ON ptt.MaPTT = ct.MaPTT
JOIN DICHVU dv ON ct.MADV = dv.MaDV
WHERE YEAR(ptt.NgayTinhTien) = 2024
  AND dv.TenDV = N'Điện';`,
    hint: 'Kết 3 bảng PHIEUTINHTIEN - CHITIETTTDV - DICHVU, lọc YEAR(NgayTinhTien) = 2024 và TenDV = N\'Điện\'.',
    trapWarning: 'Không gán cứng MADV = \'DV001\' vì đề cho tên dịch vụ là \'Điện\' chứ không cho mã dịch vụ!',
  },
  {
    id: 'SEL_201_32',
    code: 'TH24-201-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phòng 'Không gác xép' ký HĐ năm 2024 chưa có PTT nào > 4,000,000 bằng 'Chuyển khoản'",
    prompt:
      "Tìm các phòng trọ (mã, tên phòng trọ) thuộc loại 'Không gác xép' được ký hợp đồng trong năm 2024 nhưng chưa có phiếu tính tiền nào có tổng tiền thanh toán lớn hơn 4,000,000 VNĐ và thanh toán bằng phương thức 'Chuyển khoản'.",
    starterSql: `SELECT DISTINCT pt.MaPT, pt.TenPT\nFROM PHONGTRO pt\nJOIN HOPDONG hd ON pt.MaPT = hd.MaPT\n-- Lọc loại phòng, năm ký 2024 và NOT EXISTS...\n`,
    solutionSql: `SELECT DISTINCT pt.MaPT, pt.TenPT
FROM PHONGTRO pt
JOIN HOPDONG hd ON pt.MaPT = hd.MaPT
WHERE pt.LoaiPT = N'Không gác xép'
  AND YEAR(hd.NgayKy) = 2024
  AND NOT EXISTS (
      SELECT 1
      FROM HOPDONG hd2
      JOIN PHIEUTINHTIEN ptt ON hd2.MaHD = ptt.MaHD
      WHERE hd2.MaPT = pt.MaPT
        AND ptt.TongTienTT > 4000000
        AND ptt.PhuongThucTT = N'Chuyển khoản'
  );`,
    hint: 'Lấy các phòng Không gác xép có hợp đồng ký năm 2024, sau đó dùng NOT EXISTS (hoặc EXCEPT) loại đi các phòng có phiếu tính tiền TongTienTT > 4000000 AND PhuongThucTT = N\'Chuyển khoản\'.',
    trapWarning: 'Một phòng trọ có thể chưa có phiếu tính tiền nào cả (như PT005 chỉ mới có PTT hoặc chưa phát sinh). Dùng NOT EXISTS xử lý đúng cả phòng chưa có phiếu nào lẫn phòng có phiếu <= 4 triệu!',
  },
  {
    id: 'SEL_201_33',
    code: 'TH24-201-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Cư dân đang ở đã ký HĐ thuê TẤT CẢ phòng trọ loại 'Kiot' diện tích 40 m²",
    prompt:
      "Tìm thông tin cư dân (mã, họ tên) đang ở và đã ký hợp đồng thuê tất cả các phòng trọ thuộc loại 'Kiot' và diện tích bằng 40 m².",
    starterSql: `SELECT cd.MaCD, cd.HoTen\nFROM CUDAN cd\nWHERE cd.TrangThaiCD = N'Đang ở'\n  AND NOT EXISTS (\n      -- Phòng Kiot 40m2 mà cư dân cd chưa ký hợp đồng thuê\n  );`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen
FROM CUDAN cd
WHERE cd.TrangThaiCD = N'Đang ở'
  AND EXISTS (SELECT 1 FROM PHONGTRO WHERE LoaiPT = N'Kiot' AND DienTich = 40)
  AND NOT EXISTS (
      SELECT 1
      FROM PHONGTRO pt
      WHERE pt.LoaiPT = N'Kiot'
        AND pt.DienTich = 40
        AND NOT EXISTS (
            SELECT 1
            FROM HOPDONG hd
            WHERE hd.MaCD = cd.MaCD
              AND hd.MaPT = pt.MaPT
        )
  );`,
    hint: 'Nhớ điều kiện lọc trên tập bị chia: cd.TrangThaiCD = N\'Đang ở\', và điều kiện tập chia: LoaiPT = N\'Kiot\' AND DienTich = 40.',
    trapWarning: 'Nhiều bạn tập trung viết phép chia mà bỏ quên mất chữ "đang ở" (TrangThaiCD = N\'Đang ở\') ngay đầu đề bài!',
  },
  {
    id: 'SEL_201_34',
    code: 'TH24-201-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi cư dân đã rời đi, thống kê số hợp đồng ký từ năm 2022 đến năm 2024',
    prompt:
      'Với mỗi cư dân đã rời đi, hãy thống kê số lượng hợp đồng có ngày ký từ năm 2022 đến năm 2024. Thông tin hiển thị: Mã cư dân, họ tên cư dân, số lượng hợp đồng.',
    starterSql: `SELECT cd.MaCD, cd.HoTen, COUNT(hd.MaHD) AS SoLuongHD\nFROM CUDAN cd\nLEFT JOIN HOPDONG hd ON cd.MaCD = hd.MaCD\n    -- Hoàn thiện điều kiện ON, WHERE và GROUP BY...\n`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen, COUNT(hd.MaHD) AS SoLuongHD
FROM CUDAN cd
LEFT JOIN HOPDONG hd
  ON cd.MaCD = hd.MaCD
  AND YEAR(hd.NgayKy) BETWEEN 2022 AND 2024
WHERE cd.TrangThaiCD = N'Đã rời đi'
GROUP BY cd.MaCD, cd.HoTen;`,
    hint: 'Đặt YEAR(hd.NgayKy) BETWEEN 2022 AND 2024 ở mệnh đề ON của LEFT JOIN, còn cd.TrangThaiCD = N\'Đã rời đi\' đặt ở WHERE.',
    trapWarning: 'Cư dân CD004 đã rời đi nhưng chỉ có hợp đồng ký năm 2021; nếu không dùng LEFT JOIN đúng cách, CD004 (số lượng = 0) sẽ bị biến mất khỏi kết quả!',
  },
  {
    id: 'SEL_201_35',
    code: 'TH24-201-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 201 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Lồng 2 tầng: Trong các HĐ có >= 2 PTT đã thanh toán, tìm HĐ có tổng chỉ số 'Điện' ít nhất",
    prompt:
      "Trong các hợp đồng có số lượng phiếu tính tiền đã thanh toán từ 2 trở lên, tìm mã hợp đồng có tổng chỉ số đã sử dụng của dịch vụ có tên là 'Điện' ít nhất.",
    starterSql: `-- Chú ý thứ tự: Lọc tập hợp đồng có >= 2 PTT Đã thanh toán TRƯỚC, rồi mới tìm MIN tổng chỉ số Điện TRONG tập đó!\n`,
    solutionSql: `SELECT TOP 1 WITH TIES ptt.MaHD
FROM PHIEUTINHTIEN ptt
JOIN CHITIETTTDV ct ON ptt.MaPTT = ct.MaPTT
JOIN DICHVU dv ON ct.MADV = dv.MaDV
WHERE dv.TenDV = N'Điện'
  AND ptt.MaHD IN (
      SELECT MaHD
      FROM PHIEUTINHTIEN
      WHERE TinhTrangTT = N'Đã thanh toán'
      GROUP BY MaHD
      HAVING COUNT(MaPTT) >= 2
  )
GROUP BY ptt.MaHD
ORDER BY SUM(ct.ChiSoDV) ASC;`,
    hint: 'So sánh kỹ Đề 201 và Đề 202! Ở Đề 201: tập nền là "các hợp đồng có >= 2 PTT đã thanh toán", sau đó tìm cực tiểu tổng ChiSoDV của Điện trên chính tập nền đó.',
    trapWarning: 'Đề chỉ yêu cầu hiển thị duy nhất 1 cột: Mã hợp đồng (MaHD). Nếu xuất thừa cột tổng chỉ số sẽ sai định dạng cột!',
  },

  // ==================== QLPT: ĐỀ 202 (5 CÂU) ====================
  {
    id: 'SEL_202_31',
    code: 'TH24-202-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phòng trọ 'Đã cho thuê' và các phiếu tính tiền năm 2024 của phòng đó",
    prompt:
      "Liệt kê thông tin các phòng trọ (mã, tên phòng trọ) có tình trạng 'Đã cho thuê' cùng thông tin phiếu tính tiền (mã phiếu tính tiền, tổng tiền thanh toán) trong năm 2024 của phòng trọ đó.",
    starterSql: `SELECT pt.MaPT, pt.TenPT, ptt.MaPTT, ptt.TongTienTT\nFROM PHONGTRO pt\n-- Kết qua HOPDONG để tới PHIEUTINHTIEN...\n`,
    solutionSql: `SELECT pt.MaPT, pt.TenPT, ptt.MaPTT, ptt.TongTienTT
FROM PHONGTRO pt
JOIN HOPDONG hd ON pt.MaPT = hd.MaPT
JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD
WHERE pt.TinhTrangPT = N'Đã cho thuê'
  AND YEAR(ptt.NgayTinhTien) = 2024;`,
    hint: 'Bảng PHONGTRO không nối trực tiếp với PHIEUTINHTIEN mà phải nối bắc cầu qua bảng HOPDONG (MaPT -> HOPDONG -> MaHD).',
    trapWarning: 'Kiểm tra đúng điều kiện TinhTrangPT = N\'Đã cho thuê\' trên bảng PHONGTRO.',
  },
  {
    id: 'SEL_202_32',
    code: 'TH24-202-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Cư dân thuê phòng > 20m² thuộc CẢ hai loại 'Kiot' và 'Có gác xép' năm 2024",
    prompt:
      "Liệt kê các cư dân (mã, họ tên) đã ký hợp đồng thuê các phòng trọ có diện tích trên 20 m² thuộc cả hai loại 'Kiot' và 'Có gác xép' trong năm 2024.",
    starterSql: `-- Dùng INTERSECT giữa tập cư dân thuê Kiot (>20m2, 2024) và tập cư dân thuê Có gác xép (>20m2, 2024)\n`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen
FROM CUDAN cd
JOIN HOPDONG hd ON cd.MaCD = hd.MaCD
JOIN PHONGTRO pt ON hd.MaPT = pt.MaPT
WHERE pt.DienTich > 20
  AND pt.LoaiPT = N'Kiot'
  AND YEAR(hd.NgayKy) = 2024
INTERSECT
SELECT cd.MaCD, cd.HoTen
FROM CUDAN cd
JOIN HOPDONG hd ON cd.MaCD = hd.MaCD
JOIN PHONGTRO pt ON hd.MaPT = pt.MaPT
WHERE pt.DienTich > 20
  AND pt.LoaiPT = N'Có gác xép'
  AND YEAR(hd.NgayKy) = 2024;`,
    hint: 'Mỗi nhánh của INTERSECT đều phải giữ đủ cả 3 điều kiện: DienTich > 20, YEAR(NgayKy) = 2024 và LoaiPT tương ứng.',
    trapWarning: 'Không bỏ quên điều kiện DienTich > 20 ở nhánh thứ hai của INTERSECT!',
  },
  {
    id: 'SEL_202_33',
    code: 'TH24-202-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: PTT > 2,000,000 bằng 'Tiền mặt' sử dụng TẤT CẢ dịch vụ đơn giá <= 50,000",
    prompt:
      "Tìm thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) có tổng tiền thanh toán trên 2,000,000 VNĐ, thanh toán bằng phương thức 'Tiền mặt' và đã sử dụng tất cả các dịch vụ có đơn giá từ 50,000 trở xuống.",
    starterSql: `SELECT ptt.MaPTT, ptt.MaHD\nFROM PHIEUTINHTIEN ptt\nWHERE ptt.TongTienTT > 2000000\n  AND ptt.PhuongThucTT = N'Tiền mặt'\n  AND NOT EXISTS (\n      -- Dịch vụ DonGia <= 50000 mà ptt chưa sử dụng\n  );`,
    solutionSql: `SELECT ptt.MaPTT, ptt.MaHD
FROM PHIEUTINHTIEN ptt
WHERE ptt.TongTienTT > 2000000
  AND ptt.PhuongThucTT = N'Tiền mặt'
  AND EXISTS (SELECT 1 FROM DICHVU WHERE DonGia <= 50000)
  AND NOT EXISTS (
      SELECT 1
      FROM DICHVU dv
      WHERE dv.DonGia <= 50000
        AND NOT EXISTS (
            SELECT 1
            FROM CHITIETTTDV ct
            WHERE ct.MaPTT = ptt.MaPTT
              AND ct.MADV = dv.MaDV
        )
  );`,
    hint: 'Lọc tập bị chia PHIEUTINHTIEN với 2 điều kiện (TongTienTT > 2000000 AND PhuongThucTT = N\'Tiền mặt\'), tập chia DICHVU với DonGia <= 50000.',
    trapWarning: '"Trên 2,000,000" là > 2000000, còn "từ 50,000 trở xuống" là <= 50000.',
  },
  {
    id: 'SEL_202_34',
    code: 'TH24-202-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Với mỗi cư dân đang ở, thống kê số HĐ 'Đã hết hạn' có ngày hết hạn trong năm 2024",
    prompt:
      "Với mỗi cư dân đang ở, hãy thống kê số lượng hợp đồng có trạng thái hợp đồng 'Đã hết hạn' và có ngày hết hạn trong năm 2024. Thông tin hiển thị: Mã cư dân, họ tên cư dân, số lượng hợp đồng.",
    starterSql: `SELECT cd.MaCD, cd.HoTen, COUNT(hd.MaHD) AS SoLuongHD\nFROM CUDAN cd\nLEFT JOIN HOPDONG hd ON cd.MaCD = hd.MaCD\n    -- Điều kiện của hd đặt ở ON, điều kiện của cd đặt ở WHERE\n`,
    solutionSql: `SELECT cd.MaCD, cd.HoTen, COUNT(hd.MaHD) AS SoLuongHD
FROM CUDAN cd
LEFT JOIN HOPDONG hd
  ON cd.MaCD = hd.MaCD
  AND hd.TrangThaiHD = N'Đã hết hạn'
  AND YEAR(hd.NgayHetHan) = 2024
WHERE cd.TrangThaiCD = N'Đang ở'
GROUP BY cd.MaCD, cd.HoTen;`,
    hint: 'Chú ý cột ngày cần lọc là YEAR(hd.NgayHetHan) = 2024 (ngày hết hạn), đặt trong mệnh đề ON của LEFT JOIN.',
    trapWarning: 'Cư dân CD005 đang ở nhưng chỉ có hợp đồng Đang thuê (hết hạn năm 2025), nên số lượng của CD005 phải hiển thị là 0!',
  },
  {
    id: 'SEL_202_35',
    code: 'TH24-202-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLPT',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 202 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Lồng 2 tầng: Trong các HĐ có tổng chỉ số 'Điện' ít nhất, tìm HĐ có >= 2 PTT đã thanh toán",
    prompt:
      "Trong các hợp đồng có tổng chỉ số đã sử dụng của dịch vụ có tên là 'Điện' ít nhất, tìm mã hợp đồng có số lượng phiếu tính tiền đã thanh toán từ 2 trở lên.",
    starterSql: `-- Chú ý: Đảo ngược thứ tự với Đề 201! Tìm các HĐ đồng hạng tổng chỉ số Điện ít nhất TRƯỚC, rồi lọc >= 2 PTT Đã thanh toán!\n`,
    solutionSql: `SELECT ptt.MaHD
FROM PHIEUTINHTIEN ptt
WHERE ptt.TinhTrangTT = N'Đã thanh toán'
  AND ptt.MaHD IN (
      SELECT TOP 1 WITH TIES p2.MaHD
      FROM PHIEUTINHTIEN p2
      JOIN CHITIETTTDV ct ON p2.MaPTT = ct.MaPTT
      JOIN DICHVU dv ON ct.MADV = dv.MaDV
      WHERE dv.TenDV = N'Điện'
      GROUP BY p2.MaHD
      ORDER BY SUM(ct.ChiSoDV) ASC
  )
GROUP BY ptt.MaHD
HAVING COUNT(ptt.MaPTT) >= 2;`,
    hint: 'Trong bộ Hidden Test, cả HD004 và HD011 cùng có tổng chỉ số Điện nhỏ nhất (= 3), nhưng chỉ HD004 có 2 PTT đã thanh toán (HD011 chỉ có 1 PTT). Dùng TOP 1 WITH TIES ở subquery mới lấy đủ cả hai để lọc tầng ngoài!',
    trapWarning: 'Nếu ở subquery bạn dùng LIMIT 1 hoặc TOP 1 không có WITH TIES, máy có thể bốc trúng HD011 và tầng ngoài lọc >= 2 sẽ ra tập rỗng (sai hoàn toàn)!',
  },

  // ==================== QLKB: ĐỀ 301 (5 CÂU) ====================
  {
    id: 'SEL_301_31',
    code: 'TH24-301-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Bác sĩ chuyên khoa 'Tai mũi họng' và bệnh nhân khám trong năm 2024",
    prompt:
      "Liệt kê thông tin các bác sĩ (mã, họ tên) thuộc chuyên khoa 'Tai mũi họng' cùng với thông tin các bệnh nhân (mã, họ tên) mà bác sĩ đó khám bệnh trong năm 2024.",
    starterSql: `SELECT DISTINCT bs.MaBS, bs.HoTenBS, bn.MaBN, bn.HoTenBN\nFROM BACSI bs\n-- Kết KHAMBENH và BENHNHAN...\n`,
    solutionSql: `SELECT DISTINCT bs.MaBS, bs.HoTenBS, bn.MaBN, bn.HoTenBN
FROM BACSI bs
JOIN KHAMBENH kb ON bs.MaBS = kb.MaBS
JOIN BENHNHAN bn ON kb.MaBN = bn.MaBN
WHERE bs.ChuyenKhoa = N'Tai mũi họng'
  AND YEAR(kb.NgayKham) = 2024;`,
    hint: 'Dùng DISTINCT vì một bệnh nhân (như BN001) có thể khám cùng một bác sĩ Tai mũi họng nhiều lần trong năm 2024.',
    trapWarning: 'Nếu thiếu DISTINCT, cặp (BS001, BN001) sẽ bị lặp lại 2 lần do BN001 tái khám trong năm 2024!',
  },
  {
    id: 'SEL_301_32',
    code: 'TH24-301-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Bệnh nhân khám năm 2024 nhưng không có đơn thuốc đã thanh toán nào >= 100,000 VNĐ',
    prompt:
      'Liệt kê các bệnh nhân (mã, họ tên) đã được khám bệnh trong năm 2024 nhưng không có đơn thuốc nào đã thanh toán có tổng tiền thanh toán từ 100,000 VNĐ trở lên.',
    starterSql: `SELECT DISTINCT bn.MaBN, bn.HoTenBN\nFROM BENHNHAN bn\nJOIN KHAMBENH kb ON bn.MaBN = kb.MaBN\nWHERE YEAR(kb.NgayKham) = 2024\n  AND NOT EXISTS (\n      -- Đơn thuốc Đã thanh toán có TongTienTT >= 100000 của bn\n  );`,
    solutionSql: `SELECT DISTINCT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON bn.MaBN = kb.MaBN
WHERE YEAR(kb.NgayKham) = 2024
  AND NOT EXISTS (
      SELECT 1
      FROM KHAMBENH kb2
      JOIN DONTHUOC dt ON kb2.MaKB = dt.MaKB
      WHERE kb2.MaBN = bn.MaBN
        AND dt.TinhTrangDT = N'Đã thanh toán'
        AND dt.TongTienTT >= 100000
  );`,
    hint: 'Bệnh nhân có đơn thuốc >= 100,000 nhưng trạng thái "Chưa thanh toán" (như BN004) VẪN THỎA MÃN đề bài vì họ chưa có đơn thuốc nào ĐÃ THANH TOÁN >= 100,000!',
    trapWarning: 'Phải kết hợp đồng thời cả 2 điều kiện trong nhánh loại trừ: TinhTrangDT = N\'Đã thanh toán\' AND TongTienTT >= 100000.',
  },
  {
    id: 'SEL_301_33',
    code: 'TH24-301-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Đơn thuốc năm 2024 đã thanh toán có TẤT CẢ thuốc thuộc loại 'Thuốc dị ứng'",
    prompt:
      "Tìm thông tin các đơn thuốc (mã đơn thuốc, mã khám bệnh) cấp trong năm 2024 đã được thanh toán và trong chi tiết đơn thuốc có tất cả các thuốc thuộc loại 'Thuốc dị ứng'.",
    starterSql: `SELECT dt.MaDT, dt.MaKB\nFROM DONTHUOC dt\nWHERE YEAR(dt.NgayCapThuoc) = 2024\n  AND dt.TinhTrangDT = N'Đã thanh toán'\n  AND NOT EXISTS (\n      -- Thuốc loại 'Thuốc dị ứng' không có trong đơn thuốc dt\n  );`,
    solutionSql: `SELECT dt.MaDT, dt.MaKB
FROM DONTHUOC dt
WHERE YEAR(dt.NgayCapThuoc) = 2024
  AND dt.TinhTrangDT = N'Đã thanh toán'
  AND EXISTS (SELECT 1 FROM THUOC WHERE LoaiThuoc = N'Thuốc dị ứng')
  AND NOT EXISTS (
      SELECT 1
      FROM THUOC th
      WHERE th.LoaiThuoc = N'Thuốc dị ứng'
        AND NOT EXISTS (
            SELECT 1
            FROM CHITIETDT ct
            WHERE ct.MaDT = dt.MaDT
              AND ct.MaThuoc = th.MaThuoc
        )
  );`,
    hint: 'Trong Hidden Test, DT006 cũng chứa đủ tất cả thuốc dị ứng nhưng trạng thái là "Chưa thanh toán" — nhờ lọc TinhTrangDT = N\'Đã thanh toán\' ở ngoài nên DT006 sẽ bị loại đúng.',
    trapWarning: '"Cấp trong năm 2024" kiểm tra trên cột YEAR(dt.NgayCapThuoc) = 2024 của bảng DONTHUOC.',
  },
  {
    id: 'SEL_301_34',
    code: 'TH24-301-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi bệnh nhân không có thẻ BHYT, đếm số đơn thuốc cấp năm 2024 đã thanh toán',
    prompt:
      'Với mỗi bệnh nhân không có thẻ bảo hiểm y tế, hãy cho biết số lượng đơn thuốc cấp trong năm 2024 đã được thanh toán. Thông tin hiển thị: Mã bệnh nhân, họ tên bệnh nhân, số lượng.',
    starterSql: `SELECT bn.MaBN, bn.HoTenBN, COUNT(dt.MaDT) AS SoLuong\nFROM BENHNHAN bn\n-- Dùng LEFT JOIN qua KHAMBENH và DONTHUOC...\n`,
    solutionSql: `SELECT bn.MaBN, bn.HoTenBN, COUNT(dt.MaDT) AS SoLuong
FROM BENHNHAN bn
LEFT JOIN (
    SELECT kb.MaBN, dt.MaDT
    FROM KHAMBENH kb
    JOIN DONTHUOC dt ON kb.MaKB = dt.MaKB
    WHERE YEAR(dt.NgayCapThuoc) = 2024
      AND dt.TinhTrangDT = N'Đã thanh toán'
) AS d ON bn.MaBN = d.MaBN
LEFT JOIN DONTHUOC dt ON d.MaDT = dt.MaDT
WHERE bn.SoBHYT IS NULL
GROUP BY bn.MaBN, bn.HoTenBN;`,
    hint: 'Bệnh nhân không có thẻ BHYT là bn.SoBHYT IS NULL. Có thể bọc KHAMBENH JOIN DONTHUOC (lọc 2024 & Đã thanh toán) vào một subquery rồi LEFT JOIN từ BENHNHAN sang — cực kỳ sạch và không bao giờ dính bẫy chuỗi LEFT JOIN!',
    trapWarning: 'Kiểm tra giá trị NULL trong SQL bắt buộc dùng IS NULL (viết SoBHYT = NULL luôn trả về Unknown/Rỗng!).',
  },
  {
    id: 'SEL_301_35',
    code: 'TH24-301-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 301 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Lồng 2 tầng: Trong các bệnh nhân khám ít nhất, tìm người có tổng tiền đã thanh toán 2024 < 100,000',
    prompt:
      'Trong các bệnh nhân có số lần khám bệnh ít nhất, tìm bệnh nhân (mã, họ tên) có tổng số tiền đã thanh toán cho các đơn thuốc cấp trong năm 2024 ít hơn 100,000 VNĐ.',
    starterSql: `-- Bước 1: Tìm các MaBN có số lần khám bệnh ít nhất\n-- Bước 2: Lọc bệnh nhân có tổng TongTienTT (đơn cấp năm 2024, Đã thanh toán) < 100000\n`,
    solutionSql: `SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
LEFT JOIN (
    SELECT kb.MaBN, dt.TongTienTT
    FROM KHAMBENH kb
    JOIN DONTHUOC dt ON kb.MaKB = dt.MaKB
    WHERE YEAR(dt.NgayCapThuoc) = 2024
      AND dt.TinhTrangDT = N'Đã thanh toán'
) AS tt ON bn.MaBN = tt.MaBN
WHERE bn.MaBN IN (
    SELECT TOP 1 WITH TIES b2.MaBN
    FROM BENHNHAN b2
    LEFT JOIN KHAMBENH k2 ON b2.MaBN = k2.MaBN
    GROUP BY b2.MaBN
    ORDER BY COUNT(k2.MaKB) ASC
)
GROUP BY bn.MaBN, bn.HoTenBN
HAVING ISNULL(SUM(tt.TongTienTT), 0) < 100000;`,
    hint: 'Dùng LEFT JOIN + ISNULL(SUM(TongTienTT), 0) < 100000 để tính chính xác cả bệnh nhân khám 1 lần nhưng chưa có đơn thuốc nào đã thanh toán (tổng tiền đã thanh toán = 0 < 100,000)!',
    trapWarning: 'BN004 khám 1 lần (đồng hạng ít nhất) và đơn thuốc duy nhất chưa thanh toán nên tổng tiền ĐÃ thanh toán năm 2024 của BN004 bằng 0 (< 100,000). Dùng ISNULL(SUM(...), 0) với LEFT JOIN giúp không bỏ sót BN004!',
  },

  // ==================== QLKB: ĐỀ 302 (5 CÂU) ====================
  {
    id: 'SEL_302_31',
    code: 'TH24-302-C3.1',
    categoryId: 'CAT_JOIN',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 3.1',
    difficulty: 'Cơ bản',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Bệnh nhân ở 'Tp.HCM' và thông tin đơn thuốc cấp trong năm 2024",
    prompt:
      "Liệt kê thông tin các bệnh nhân (mã, họ tên) có địa chỉ ở 'Tp.HCM' cùng thông tin đơn thuốc (mã đơn thuốc, tổng tiền thanh toán) cấp trong năm 2024 của bệnh nhân đó.",
    starterSql: `SELECT bn.MaBN, bn.HoTenBN, dt.MaDT, dt.TongTienTT\nFROM BENHNHAN bn\n-- Kết KHAMBENH và DONTHUOC...\n`,
    solutionSql: `SELECT bn.MaBN, bn.HoTenBN, dt.MaDT, dt.TongTienTT
FROM BENHNHAN bn
JOIN KHAMBENH kb ON bn.MaBN = kb.MaBN
JOIN DONTHUOC dt ON kb.MaKB = dt.MaKB
WHERE bn.DiaChi = N'Tp.HCM'
  AND YEAR(dt.NgayCapThuoc) = 2024;`,
    hint: 'Kết BENHNHAN -> KHAMBENH -> DONTHUOC, lọc DiaChi = N\'Tp.HCM\' (hoặc LIKE N\'%Tp.HCM%\') và YEAR(NgayCapThuoc) = 2024.',
    trapWarning: 'Xuất đúng 4 cột: MaBN, HoTenBN, MaDT, TongTienTT.',
  },
  {
    id: 'SEL_302_32',
    code: 'TH24-302-C3.2',
    categoryId: 'CAT_SET',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 3.2',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép Giao: Bệnh nhân BHYT >= 0.1 khám bởi bác sĩ thuộc CẢ 'Nội khoa' và 'Tai mũi họng' năm 2024",
    prompt:
      "Liệt kê các bệnh nhân (mã, họ tên) có tỷ lệ chi phí do bảo hiểm y tế chi trả từ 0.1 trở lên và được khám bởi bác sĩ thuộc cả hai chuyên khoa 'Nội khoa' và 'Tai mũi họng' trong năm 2024.",
    starterSql: `-- Dùng INTERSECT giữa lượt khám chuyên khoa 'Nội khoa' và 'Tai mũi họng' năm 2024\n`,
    solutionSql: `SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON bn.MaBN = kb.MaBN
JOIN BACSI bs ON kb.MaBS = bs.MaBS
WHERE bn.BHYTChiTra >= 0.1
  AND YEAR(kb.NgayKham) = 2024
  AND bs.ChuyenKhoa = N'Nội khoa'
INTERSECT
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON bn.MaBN = kb.MaBN
JOIN BACSI bs ON kb.MaBS = bs.MaBS
WHERE bn.BHYTChiTra >= 0.1
  AND YEAR(kb.NgayKham) = 2024
  AND bs.ChuyenKhoa = N'Tai mũi họng';`,
    hint: 'Dùng INTERSECT trên hai tập bệnh nhân có BHYTChiTra >= 0.1 được khám trong năm 2024 ở từng chuyên khoa.',
    trapWarning: 'Trong Hidden Test có BN006 cũng khám cả Nội khoa và Tai mũi họng năm 2024 nhưng BHYTChiTra = 0.05 (< 0.1) — nhớ kiểm tra BHYTChiTra >= 0.1!',
  },
  {
    id: 'SEL_302_33',
    code: 'TH24-302-C3.3',
    categoryId: 'CAT_DIVISION',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 3.3',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: "Phép chia: Thuốc 'Thuốc giảm đau' có trong TẤT CẢ đơn thuốc ngày 01/12/2024 đã thanh toán",
    prompt:
      "Tìm thông tin các thuốc (mã, tên thuốc) thuộc loại 'Thuốc giảm đau' có trong chi tiết của tất cả các đơn thuốc cấp vào ngày 01/12/2024 và đã được thanh toán.",
    starterSql: `SELECT th.MaThuoc, th.TenThuoc\nFROM THUOC th\nWHERE th.LoaiThuoc = N'Thuốc giảm đau'\n  AND NOT EXISTS (\n      -- Đơn thuốc cấp ngày 01/12/2024 Đã thanh toán mà không có thuốc th\n  );`,
    solutionSql: `SELECT th.MaThuoc, th.TenThuoc
FROM THUOC th
WHERE th.LoaiThuoc = N'Thuốc giảm đau'
  AND EXISTS (
      SELECT 1 FROM DONTHUOC
      WHERE NgayCapThuoc = '01/12/2024' AND TinhTrangDT = N'Đã thanh toán'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM DONTHUOC dt
      WHERE dt.NgayCapThuoc = '01/12/2024'
        AND dt.TinhTrangDT = N'Đã thanh toán'
        AND NOT EXISTS (
            SELECT 1
            FROM CHITIETDT ct
            WHERE ct.MaDT = dt.MaDT
              AND ct.MaThuoc = th.MaThuoc
        )
  );`,
    hint: 'Tập bị chia: THUOC (LoaiThuoc = N\'Thuốc giảm đau\'); Tập chia: DONTHUOC (NgayCapThuoc = \'01/12/2024\' AND TinhTrangDT = N\'Đã thanh toán\').',
    trapWarning: 'Trong Hidden Test có thêm đơn DT008 cấp ngày 01/12/2024 nhưng trạng thái là "Chưa thanh toán". Nếu quên lọc TinhTrangDT = N\'Đã thanh toán\' trên tập chia sẽ bị mất kết quả!',
  },
  {
    id: 'SEL_302_34',
    code: 'TH24-302-C3.4',
    categoryId: 'CAT_GROUP',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 3.4',
    difficulty: 'Trung bình',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Với mỗi bác sĩ, thống kê số lượt bệnh nhân có thẻ BHYT đã khám trong năm 2024',
    prompt:
      'Với mỗi bác sĩ, hãy cho biết số lượt bệnh nhân có thẻ bảo hiểm y tế mà bác sĩ đó đã khám trong năm 2024. Thông tin hiển thị: Mã bác sĩ, họ tên bác sĩ, số lượt.',
    starterSql: `SELECT bs.MaBS, bs.HoTenBS, COUNT(kb_bhyt.MaKB) AS SoLuot\nFROM BACSI bs\n-- Dùng LEFT JOIN với các lượt khám năm 2024 của bệnh nhân có SoBHYT IS NOT NULL...\n`,
    solutionSql: `SELECT bs.MaBS, bs.HoTenBS, COUNT(d.MaKB) AS SoLuot
FROM BACSI bs
LEFT JOIN (
    SELECT kb.MaKB, kb.MaBS
    FROM KHAMBENH kb
    JOIN BENHNHAN bn ON kb.MaBN = bn.MaBN
    WHERE YEAR(kb.NgayKham) = 2024
      AND bn.SoBHYT IS NOT NULL
) AS d ON bs.MaBS = d.MaBS
GROUP BY bs.MaBS, bs.HoTenBS;`,
    hint: '"Số lượt bệnh nhân... đã khám" đếm theo số lượt khám MaKB (COUNT(MaKB)) của các bệnh nhân có SoBHYT IS NOT NULL trong năm 2024. Dùng LEFT JOIN để bác sĩ không có lượt nào (như BS003, BS004) vẫn hiển thị số lượt = 0.',
    trapWarning: 'Phân biệt "số lượt khám" (COUNT(MaKB)) với "số bệnh nhân" (COUNT(DISTINCT MaBN)): đề hỏi "số lượt ... mà bác sĩ đó đã khám" và tiêu đề cột là "số lượt" nên đếm trên MaKB!',
  },
  {
    id: 'SEL_302_35',
    code: 'TH24-302-C3.5',
    categoryId: 'CAT_EXTREMA',
    schemaId: 'QLKB',
    examSource: 'Thực hành HK1 (2024–2025) – Đề 302 – Câu 3.5',
    difficulty: 'Nâng cao',
    points: 1.0,
    gradingType: 'SELECT',
    ordered: false,
    title: 'Lồng 2 tầng: Trong các bệnh nhân khám nhiều nhất, tìm người đã thanh toán > 250,000 năm 2024',
    prompt:
      'Trong các bệnh nhân có số lần khám bệnh nhiều nhất, tìm bệnh nhân (mã, họ tên) có tổng số tiền đã thanh toán cho các đơn thuốc cấp trong năm 2024 nhiều hơn 250,000 VNĐ.',
    starterSql: `-- Tìm các bệnh nhân có COUNT(MaKB) lớn nhất, sau đó lọc SUM(TongTienTT) năm 2024 (Đã thanh toán) > 250000\n`,
    solutionSql: `SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON bn.MaBN = kb.MaBN
JOIN DONTHUOC dt ON kb.MaKB = dt.MaKB
WHERE YEAR(dt.NgayCapThuoc) = 2024
  AND dt.TinhTrangDT = N'Đã thanh toán'
  AND bn.MaBN IN (
      SELECT TOP 1 WITH TIES MaBN
      FROM KHAMBENH
      GROUP BY MaBN
      ORDER BY COUNT(MaKB) DESC
  )
GROUP BY bn.MaBN, bn.HoTenBN
HAVING SUM(dt.TongTienTT) > 250000;`,
    hint: 'Tầng trong lấy TOP 1 WITH TIES MaBN từ bảng KHAMBENH theo COUNT(MaKB) DESC; tầng ngoài tính SUM(dt.TongTienTT) cho các đơn thuốc Đã thanh toán cấp năm 2024.',
    trapWarning: 'Nhớ dùng cột TongTienTT (tổng tiền bệnh nhân thanh toán sau BHYT) chứ không phải TriGiaDT!',
  },
];
