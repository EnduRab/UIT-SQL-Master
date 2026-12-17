/**
 * Automated Verification Suite for the Differential SQL Judge
 * Verifies:
 * 1. All 108 official solutions across all 9 categories pass (True Positives)
 * 2. Equivalent solutions written in different SQL styles pass (True Positives)
 * 3. Intentionally buggy solutions (off-by-one boundaries, prompt's 20049000 example, scalar-var multi-row trigger bug,
 *    syntax error inside IF branch, incomplete composite PK, missing FK, hardcoded SELECT IDs, missing ORDER BY,
 *    INNER JOIN instead of LEFT JOIN, infinite recursive CTE timeout) are caught with counterexamples (True Negatives)
 */

import { QUESTIONS, QUESTION_MAP } from '../data/questions/index.js';
import { SCHEMA_MAP } from '../data/schemas/index.js';
import { gradeQuestion } from './sqlGrader.js';

export const EQUIVALENT_VALID_CASES = [
  {
    name: 'CHECK viết kiểu >= AND <= thay vì BETWEEN (GiaPT)',
    questionId: 'CHK_102_21',
    sql: 'ALTER TABLE PHONGTRO ADD CHECK (GiaPT >= 500000 AND GiaPT <= 20000000);',
  },
  {
    name: 'CHECK viết kiểu OR kèm IS NOT NULL thay vì IN',
    questionId: 'CHK_101_22',
    sql: "ALTER TABLE PHIEUTINHTIEN ADD CONSTRAINT CK_TT CHECK (TinhTrangTT IS NOT NULL AND (TinhTrangTT = N'Chưa thanh toán' OR TinhTrangTT = N'Đã thanh toán'));",
  },
  {
    name: 'CHECK viết phủ định NOT (NgayKy > NgayHetHan)',
    questionId: 'CHK_202_21',
    sql: 'ALTER TABLE HOPDONG ADD CHECK (NOT (NgayKy > NgayHetHan));',
  },
  {
    name: 'DDL tách khóa ngoại ra ALTER TABLE ADD CONSTRAINT ở cuối script',
    questionId: 'DDL_QLCS_01',
    sql: `
      CREATE TABLE CASI (MaCS char(5) PRIMARY KEY, HoTen varchar(30), NgaySinh smalldatetime, SoDT varchar(15));
      CREATE TABLE TACGIA (MaTG char(5) PRIMARY KEY, HoTen varchar(20), NgSinh smalldatetime, SoDT int);
      CREATE TABLE BAIHAT (MaBH char(5) PRIMARY KEY, TenBH varchar(25), NgayST smalldatetime, MaTG char(5));
      CREATE TABLE LICHDIEN (NgayDien smalldatetime, MaCS char(5), MaBH char(5), DiaDiem varchar(50), TenSK varchar(20), PRIMARY KEY (NgayDien, MaCS, MaBH));
      ALTER TABLE BAIHAT ADD CONSTRAINT FK_BH_TG FOREIGN KEY (MaTG) REFERENCES TACGIA(MaTG);
      ALTER TABLE LICHDIEN ADD CONSTRAINT FK_LD_CS FOREIGN KEY (MaCS) REFERENCES CASI(MaCS);
      ALTER TABLE LICHDIEN ADD CONSTRAINT FK_LD_BH FOREIGN KEY (MaBH) REFERENCES BAIHAT(MaBH);
    `,
  },
  {
    name: 'TRIGGER trường phái #2: Tự động tính và UPDATE ThanhTien = ChiSoDV * DonGia (Multi-Oracle)',
    questionId: 'TRG_101_23',
    sql: `
      CREATE TRIGGER TRG_AutoTinhThanhTien ON CHITIETTTDV FOR INSERT AS
      BEGIN
        UPDATE CHITIETTTDV
        SET ThanhTien = ChiSoDV * (SELECT DonGia FROM DICHVU WHERE DICHVU.MaDV = CHITIETTTDV.MADV)
        WHERE EXISTS (
          SELECT 1 FROM inserted i WHERE i.MaPTT = CHITIETTTDV.MaPTT AND i.MADV = CHITIETTTDV.MADV
        );
      END;
    `,
  },
  {
    name: 'TRIGGER viết bằng cú pháp chuẩn SQLite (AFTER INSERT + NEW + RAISE ABORT)',
    questionId: 'TRG_QLCS_2B',
    sql: `
      CREATE TRIGGER TRG_SQLite_NgayDien
      AFTER INSERT ON LICHDIEN
      BEGIN
        SELECT RAISE(ABORT, 'NgayDien <= NgaySinh')
        WHERE NEW.NgayDien <= (SELECT NgaySinh FROM CASI WHERE MaCS = NEW.MaCS);
      END;
    `,
    noteOnlyInsert: false,
  },
  {
    name: 'SELECT Phép Hiệu viết bằng NOT EXISTS thay vì EXCEPT',
    questionId: 'CK22_D1_D',
    sql: `
      SELECT DISTINCT kh.MAKH, kh.TENKH
      FROM KHACHHANG kh
      JOIN TRAGOP tg ON kh.MAKH = tg.MAKH
      JOIN CANHO ch ON tg.MACH = ch.MACH
      JOIN LOAICH lch ON ch.MALCH = lch.MALCH
      WHERE lch.NHOMCC = N'cao cấp'
        AND NOT EXISTS (
          SELECT 1
          FROM TRAGOP tg2
          JOIN CANHO ch2 ON tg2.MACH = ch2.MACH
          JOIN LOAICH l2 ON ch2.MALCH = l2.MALCH
          WHERE tg2.MAKH = kh.MAKH AND l2.NHOMCC = N'trung cấp'
        );
    `,
  },
  {
    name: 'SELECT Phép Chia viết bằng GROUP BY + HAVING COUNT(DISTINCT) thay vì NOT EXISTS kép',
    questionId: 'SEL_101_33',
    sql: `
      SELECT ptt.MaPTT, ptt.MaHD
      FROM PHIEUTINHTIEN ptt
      JOIN CHITIETTTDV ct ON ptt.MaPTT = ct.MaPTT
      JOIN DICHVU dv ON ct.MADV = dv.MaDV
      WHERE YEAR(ptt.NgayTinhTien) = 2024
        AND dv.DonGia <= 150000
      GROUP BY ptt.MaPTT, ptt.MaHD
      HAVING COUNT(DISTINCT dv.MaDV) = (SELECT COUNT(*) FROM DICHVU WHERE DonGia <= 150000)
         AND COUNT(DISTINCT dv.MaDV) > 0;
    `,
  },
  {
    name: 'SELECT Cực trị viết bằng >= ALL (...) thay vì TOP 1 WITH TIES',
    questionId: 'SEL_QLCS_3F',
    sql: `
      SELECT cs.MaCS, cs.HoTen
      FROM CASI cs
      JOIN LICHDIEN ld ON cs.MaCS = ld.MaCS
      JOIN BAIHAT bh ON ld.MaBH = bh.MaBH
      JOIN TACGIA tg ON bh.MaTG = tg.MaTG
      WHERE tg.HoTen = N'Trịnh Công Sơn'
      GROUP BY cs.MaCS, cs.HoTen
      HAVING COUNT(DISTINCT ld.MaBH) >= ALL (
        SELECT COUNT(DISTINCT ld2.MaBH)
        FROM LICHDIEN ld2
        JOIN BAIHAT bh2 ON ld2.MaBH = bh2.MaBH
        JOIN TACGIA tg2 ON bh2.MaTG = tg2.MaTG
        WHERE tg2.HoTen = N'Trịnh Công Sơn'
        GROUP BY ld2.MaCS
      );
    `,
  },
  {
    name: 'SELECT tính tổng thu nhập từ bảng chi tiết THUNHAP thay vì TNCT + TNKCT',
    questionId: 'CK25_D1_F',
    sql: `
      SELECT TOP 1 WITH TIES nnt.MaNNT, nnt.HoTen, SUM(tn.SoTien) AS TongTN
      FROM NGUOINOPTHUE nnt
      JOIN QTTHUE qt ON nnt.MaNNT = qt.MaNNT
      JOIN THUNHAP tn ON qt.MaQT = tn.MaQT
      WHERE qt.NamTT = 2025
        AND qt.TTQT = N'Đã hoàn thành'
        AND (SELECT COUNT(*) FROM DONGTHUE dt WHERE dt.MaQT = qt.MaQT) = 1
      GROUP BY nnt.MaNNT, nnt.HoTen, qt.MaQT
      ORDER BY SUM(tn.SoTien) DESC;
    `,
  },
];

// Adjust case #6 (TRG_QLCS_2B also tests UPDATE, so provide both INSERT and UPDATE SQLite triggers!)
EQUIVALENT_VALID_CASES[5].sql = `
  CREATE TRIGGER TRG_SQLite_NgayDien_Ins AFTER INSERT ON LICHDIEN
  BEGIN
    SELECT RAISE(ABORT, 'NgayDien <= NgaySinh')
    WHERE NEW.NgayDien <= (SELECT NgaySinh FROM CASI WHERE MaCS = NEW.MaCS);
  END;
  CREATE TRIGGER TRG_SQLite_NgayDien_Upd AFTER UPDATE ON LICHDIEN
  BEGIN
    SELECT RAISE(ABORT, 'NgayDien <= NgaySinh')
    WHERE NEW.NgayDien <= (SELECT NgaySinh FROM CASI WHERE MaCS = NEW.MaCS);
  END;
`;

export const ADVERSARIAL_BUGGY_CASES = [
  {
    name: 'CHECK ví dụ trong Prompt: BETWEEN 500000 AND 20049000 (lọt khe dưới 20500000 cũ!)',
    questionId: 'CHK_102_21',
    sql: 'ALTER TABLE PHONGTRO ADD CHECK (GiaPT BETWEEN 500000 AND 20049000);',
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'CHECK lệch dấu biên dưới: DienTich > 10 thay vì >= 10',
    questionId: 'CHK_101_21',
    sql: 'ALTER TABLE PHONGTRO ADD CHECK (DienTich > 10 AND DienTich <= 50);',
    expectedStatus: 'Wrong Answer',
  },
  {
    name: "CHECK thừa giá trị ngoại lệ trong IN ('viên', 'hộp', 'lọ', 'vỉ', 'ống')",
    questionId: 'CHK_302_22',
    sql: "ALTER TABLE THUOC ADD CHECK (DVT IN (N'viên', N'hộp', N'lọ', N'vỉ', N'ống'));",
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'CHECK gõ sai tên cột (không được tính nhầm là chặn đúng!)',
    questionId: 'CHK_101_21',
    sql: 'ALTER TABLE PHONGTRO ADD CHECK (DienTich_SaiTen BETWEEN 10 AND 50);',
    expectedStatus: 'Syntax',
  },
  {
    name: 'CHECK sai dấu so sánh ngày: NgayKy < NgayHetHan thay vì <=',
    questionId: 'CHK_202_21',
    sql: 'ALTER TABLE HOPDONG ADD CHECK (NgayKy < NgayHetHan);',
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'DDL khai báo thiếu 1 cột trong khóa chính tổ hợp LICHDIEN(NgayDien, MaCS)',
    questionId: 'DDL_QLCS_01',
    sql: `
      CREATE TABLE CASI (MaCS char(5) PRIMARY KEY, HoTen varchar(30), NgaySinh smalldatetime, SoDT varchar(15));
      CREATE TABLE TACGIA (MaTG char(5) PRIMARY KEY, HoTen varchar(20), NgSinh smalldatetime, SoDT int);
      CREATE TABLE BAIHAT (MaBH char(5) PRIMARY KEY, TenBH varchar(25), NgayST smalldatetime, MaTG char(5) REFERENCES TACGIA(MaTG));
      CREATE TABLE LICHDIEN (NgayDien smalldatetime, MaCS char(5) REFERENCES CASI(MaCS), MaBH char(5) REFERENCES BAIHAT(MaBH), DiaDiem varchar(50), TenSK varchar(20), PRIMARY KEY (NgayDien, MaCS));
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'DDL bỏ sót khóa ngoại BAIHAT.MaTG -> TACGIA(MaTG)',
    questionId: 'DDL_QLCS_01',
    sql: `
      CREATE TABLE CASI (MaCS char(5) PRIMARY KEY, HoTen varchar(30), NgaySinh smalldatetime, SoDT varchar(15));
      CREATE TABLE TACGIA (MaTG char(5) PRIMARY KEY, HoTen varchar(20), NgSinh smalldatetime, SoDT int);
      CREATE TABLE BAIHAT (MaBH char(5) PRIMARY KEY, TenBH varchar(25), NgayST smalldatetime, MaTG char(5));
      CREATE TABLE LICHDIEN (NgayDien smalldatetime, MaCS char(5) REFERENCES CASI(MaCS), MaBH char(5) REFERENCES BAIHAT(MaBH), DiaDiem varchar(50), TenSK varchar(20), PRIMARY KEY (NgayDien, MaCS, MaBH));
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'TRIGGER lỗi kinh điển dùng biến đơn @ma chỉ cập nhật được 1 dòng khi INSERT đa dòng!',
    questionId: 'TRG_201_23',
    sql: `
      CREATE TRIGGER TRG_BuggyScalar ON CHITIETTTDV FOR INSERT AS
      BEGIN
        DECLARE @ma char(5);
        SELECT @ma = MaPTT FROM inserted;
        UPDATE PHIEUTINHTIEN
        SET SoTienDichVu = (SELECT ISNULL(SUM(ThanhTien), 0) FROM CHITIETTTDV WHERE MaPTT = @ma)
        WHERE MaPTT = @ma;
      END;
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'TRIGGER quên ISNULL(..., 0) khi xóa hết dòng chi tiết cuối cùng',
    questionId: 'TRG_202_23',
    sql: `
      CREATE TRIGGER TRG_BuggyNull ON CHITIETTTDV FOR DELETE AS
      BEGIN
        UPDATE PHIEUTINHTIEN
        SET SoTienDichVu = (SELECT SUM(ThanhTien) FROM CHITIETTTDV WHERE MaPTT = PHIEUTINHTIEN.MaPTT)
        WHERE MaPTT IN (SELECT MaPTT FROM deleted);
      END;
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'TRIGGER có lỗi tên cột/bảng bên trong nhánh IF (không được tính nhầm là chặn đúng!)',
    questionId: 'TRG_QLCS_2B',
    sql: `
      CREATE TRIGGER TRG_BuggySyntaxInBranch ON LICHDIEN FOR INSERT, UPDATE AS
      BEGIN
        IF EXISTS (SELECT 1 FROM inserted i JOIN CASI c ON i.MaCS = c.MaCS WHERE i.NgayDien <= c.NgaySinh)
        BEGIN
          SELECT CotKhongTonTai FROM BangKhongTonTai;
          ROLLBACK TRANSACTION;
        END
      END;
    `,
    expectedStatus: 'Syntax / Runtime Error',
  },
  {
    name: 'SELECT lệch dấu biên: GiaPT >= 5000000 thay vì > 5000000',
    questionId: 'SEL_101_31',
    sql: `
      SELECT DISTINCT pt.MaPT, pt.TenPT, cd.MaCD, cd.HoTen
      FROM PHONGTRO pt
      JOIN HOPDONG hd ON pt.MaPT = hd.MaPT
      JOIN CUDAN cd ON hd.MaCD = cd.MaCD
      WHERE pt.GiaPT >= 5000000 AND YEAR(hd.NgayKy) = 2024;
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: "SELECT gian lận gài cứng mã kết quả: SELECT 'HD004' AS MaHD",
    questionId: 'SEL_202_35',
    sql: "SELECT 'HD004' AS MaHD;",
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'SELECT bỏ quên mệnh đề ORDER BY trên bài yêu cầu sắp xếp',
    questionId: 'CK23_D2_A',
    sql: `
      SELECT nv.MaNV, nv.HoTen, tg.MaDT
      FROM NHANVIEN nv
      JOIN THAMGIADT tg ON nv.MaNV = tg.MaNV
      WHERE tg.VaiTroDT = N'chủ nhiệm';
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'SELECT dùng INNER JOIN thay vì LEFT JOIN ở bài "Với mỗi hợp đồng..."',
    questionId: 'SEL_101_34',
    sql: `
      SELECT hd.MaHD, hd.MaCD, COUNT(ptt.MaPTT) AS SoLuong
      FROM HOPDONG hd
      JOIN PHIEUTINHTIEN ptt ON hd.MaHD = ptt.MaHD
      WHERE ptt.TinhTrangTT = N'Đã thanh toán'
        AND ptt.PhuongThucTT = N'Chuyển khoản'
        AND YEAR(ptt.NgayTinhTien) = 2024
      GROUP BY hd.MaHD, hd.MaCD;
    `,
    expectedStatus: 'Wrong Answer',
  },
  {
    name: 'SELECT đệ quy vô hạn (kiểm tra Sandbox Worker tự động ngắt Timeout)',
    questionId: 'SEL_101_31',
    sql: 'WITH RECURSIVE inf(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM inf) SELECT * FROM inf;',
    expectedStatus: 'Time Limit Exceeded',
    timeoutMs: 800,
  },
];

/**
 * Run the verification matrix (official questions + 10 alternate valid + 15 adversarial buggy).
 * Pass quickOnly=true to verify a representative sample of official questions + all 25 equivalent/adversarial cases in <3s.
 */
export async function runFullGraderAudit(quickOnly = false) {
  const start = performance.now();

  // 1. Official Questions
  const targetQuestions = quickOnly
    ? QUESTIONS.filter((q) => q.ordered || q.schemaId === 'QLTHUE' || q.gradingType !== 'SELECT')
    : QUESTIONS;
  let officialPassed = 0;
  const officialFailures = [];
  for (const q of targetQuestions) {
    const schema = SCHEMA_MAP[q.schemaId];
    const rep = await gradeQuestion(q, schema, q.solutionSql);
    if (rep.passed) {
      officialPassed++;
    } else {
      officialFailures.push({ id: q.id, code: q.code, status: rep.status, summary: rep.summary });
    }
  }

  // 2. Alternate Equivalent Valid Solutions (True Positives)
  let eqPassed = 0;
  const eqResults = [];
  for (const tc of EQUIVALENT_VALID_CASES) {
    const q = QUESTION_MAP[tc.questionId];
    const schema = SCHEMA_MAP[q.schemaId];
    const rep = await gradeQuestion(q, schema, tc.sql);
    if (rep.passed) eqPassed++;
    eqResults.push({
      name: tc.name,
      questionId: tc.questionId,
      passedAsExpected: rep.passed === true,
      status: rep.status,
      summary: rep.summary,
    });
  }

  // 3. Adversarial Buggy Solutions (True Negatives)
  let advCaught = 0;
  const advResults = [];
  for (const tc of ADVERSARIAL_BUGGY_CASES) {
    const q = QUESTION_MAP[tc.questionId];
    const schema = SCHEMA_MAP[q.schemaId];
    const rep = await gradeQuestion(q, schema, tc.sql, { timeoutMs: tc.timeoutMs || 2500 });
    const statusMatches = rep.passed === false && rep.status.includes(tc.expectedStatus);
    if (statusMatches) advCaught++;
    advResults.push({
      name: tc.name,
      questionId: tc.questionId,
      caughtProperly: statusMatches,
      gotPassed: rep.passed,
      gotStatus: rep.status,
      counterexample: rep.counterexample?.title || rep.summary,
    });
  }

  return {
    elapsedMs: Math.round(performance.now() - start),
    officialChecked: {
      total: targetQuestions.length,
      passed: officialPassed,
      failures: officialFailures,
    },
    equivalentValid: {
      total: EQUIVALENT_VALID_CASES.length,
      passed: eqPassed,
      details: eqResults,
    },
    adversarialBuggy: {
      total: ADVERSARIAL_BUGGY_CASES.length,
      caught: advCaught,
      details: advResults,
    },
  };
}
