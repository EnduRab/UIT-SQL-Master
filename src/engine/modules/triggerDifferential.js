/**
 * Multi-Oracle Differential Behavioral Grader for TRIGGER Questions (Dạng 3)
 * - Supports both T-SQL triggers (inserted / deleted) and Native SQLite triggers (NEW / OLD)
 * - Strictly separates TriggerAbortSignal (intentional ROLLBACK/RAISERROR) from TriggerRuntimeError (syntax/column bugs)
 * - Generates single-row boundary probes, user-constant probes, multi-row batch DML across multiple parents, and delete-to-zero scenarios
 * - Compares BOTH accept/rollback outcome AND full post-transaction database snapshots across all tables!
 */

import { transpileTsqlToSqlite } from '../tsqlTranspiler.js';
import { extractDifferentialProbes } from '../sqlAstExtractor.js';
import {
  createSandboxDb,
  classifySqlError,
  snapshotDatabase,
  compareSnapshots,
  parseTsqlTrigger,
  runDmlWithTrigger,
} from '../differentialCore.js';

/**
 * Compile/parse a trigger SQL string into a uniform triggerMeta descriptor.
 */
function compileTriggerMeta(rawSql) {
  const isNativeSqlite =
    /\bCREATE\s+TRIGGER\b/i.test(rawSql) &&
    /\b(?:BEFORE|AFTER|INSTEAD\s+OF)\s+(?:INSERT|UPDATE|DELETE)\s+ON\b/i.test(rawSql) &&
    !/\binserted\b|\bdeleted\b/i.test(rawSql);

  if (isNativeSqlite) {
    return { isNativeSqlite: true, rawSql };
  }

  const parsed = parseTsqlTrigger(rawSql);
  if (!parsed) return null;
  return { isNativeSqlite: false, parsed, rawSql };
}

/**
 * Build the list of valid Oracle Trigger definitions for a question.
 * Specifically handles UIT's two accepted schools of thought for ThanhTien = ChiSoDV * DonGia (101 & 102):
 * - Oracle 1: Check & ROLLBACK on mismatch
 * - Oracle 2: Auto-compute & UPDATE ThanhTien = ChiSoDV * DonGia
 */
function getOracleTriggerSqls(question) {
  const oracles = [question.solutionSql];
  if (Array.isArray(question.alternateOracleSqls)) {
    oracles.push(...question.alternateOracleSqls);
  }

  if (question.id === 'TRG_101_23') {
    oracles.push(`
      CREATE TRIGGER TRG_Auto_101 ON CHITIETTTDV FOR INSERT AS
      BEGIN
        UPDATE CHITIETTTDV
        SET ThanhTien = ChiSoDV * (SELECT DonGia FROM DICHVU WHERE DICHVU.MaDV = CHITIETTTDV.MADV)
        WHERE EXISTS (
          SELECT 1 FROM inserted i
          WHERE i.MaPTT = CHITIETTTDV.MaPTT AND i.MADV = CHITIETTTDV.MADV
        );
      END;
    `);
  } else if (question.id === 'TRG_102_23') {
    oracles.push(`
      CREATE TRIGGER TRG_Auto_102 ON CHITIETTTDV FOR UPDATE AS
      BEGIN
        UPDATE CHITIETTTDV
        SET ThanhTien = ChiSoDV * (SELECT DonGia FROM DICHVU WHERE DICHVU.MaDV = CHITIETTTDV.MADV)
        WHERE EXISTS (
          SELECT 1 FROM inserted i
          WHERE i.MaPTT = CHITIETTTDV.MaPTT AND i.MADV = CHITIETTTDV.MADV
        );
      END;
    `);
  }

  return oracles;
}

/**
 * Generate comprehensive single-row + multi-row batch + boundary scenarios for Trigger Differential Testing.
 */
function generateTriggerScenarios(question, schema, oracleMetas, probes) {
  const scenarios = [];

  // 1. Keep hand-written test cases as baseline
  if (Array.isArray(question.triggerTests)) {
    for (const tc of question.triggerTests) {
      scenarios.push({
        category: 'Test viết tay cơ sở',
        label: tc.name,
        seedSql: tc.seedSql || null,
        actions: tc.actions,
      });
    }
  }

  const primaryOracle = oracleMetas[0];
  const targetTable = primaryOracle.isNativeSqlite
    ? (primaryOracle.rawSql.match(/\bON\s+([A-Za-z_][A-Za-z0-9_]*)/i)?.[1] || '').toUpperCase()
    : primaryOracle.parsed.tableName.toUpperCase();

  const events = primaryOracle.isNativeSqlite
    ? ['INSERT', 'UPDATE', 'DELETE'].filter((e) => new RegExp(`\\b${e}\\b`, 'i').test(primaryOracle.rawSql))
    : primaryOracle.parsed.events;

  // 2. Domain-aware & white-box boundary scenarios per target table & event
  if (targetTable === 'CHITIETTTDV') {
    if (events.includes('INSERT')) {
      // Different bill & service (anti-hardcode PT108 / DV001)
      scenarios.push({
        category: 'Tự sinh đơn dòng khác bản ghi',
        label: 'INSERT hợp lệ trên PT107 với DV002 (20,000 x 3 = 60,000)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT107', 'DV002', 3, 60000);"],
      });
      scenarios.push({
        category: 'Tự sinh số thực (Float)',
        label: 'INSERT chỉ số lẻ trên PT107 với DV003 (30,000 x 2.5 = 75,000)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT107', 'DV003', 2.5, 75000);"],
      });
      // Off-by-one boundary probes (+1 and -1 VND)
      scenarios.push({
        category: 'Tự sinh lệch biên +1 VNĐ',
        label: 'INSERT lệch biên +1 trên PT107 (20,000 x 3 nhưng ghi 60,001)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT107', 'DV002', 3, 60001);"],
      });
      scenarios.push({
        category: 'Tự sinh lệch biên -1 VNĐ',
        label: 'INSERT lệch biên -1 trên PT107 (20,000 x 3 nhưng ghi 59,999)',
        actions: ["INSERT INTO CHITIETTTDV VALUES ('PT107', 'DV002', 3, 59999);"],
      });
      // Probe user-invented numeric constants!
      for (const uNum of probes.userOnlyNumbers.slice(0, 4)) {
        if (uNum > 0 && uNum < 10000) {
          scenarios.push({
            category: 'Tự sinh theo mốc lạ trong code người học',
            label: `INSERT tại mốc ChiSoDV = ${uNum} (DV001 giá 4,000 -> ${uNum * 4000})`,
            actions: [`INSERT INTO CHITIETTTDV VALUES ('PT104', 'DV001', ${uNum}, ${uNum * 4000});`],
          });
        }
      }
      // MULTI-ROW BATCH INSERT across 2 DIFFERENT bills (catches scalar @var trigger bugs!)
      scenarios.push({
        category: 'Tự sinh ĐA DÒNG (Multi-row Batch)',
        label: 'INSERT cùng lúc 2 dòng hợp lệ trên 2 phiếu khác nhau (PT104 và PT107)',
        actions: [
          "INSERT INTO CHITIETTTDV VALUES ('PT104', 'DV003', 2, 60000), ('PT107', 'DV002', 5, 100000);",
        ],
      });
      // MULTI-ROW BATCH INSERT with 1 valid + 1 invalid row
      scenarios.push({
        category: 'Tự sinh ĐA DÒNG (1 đúng + 1 sai)',
        label: 'INSERT cùng lúc 1 dòng đúng (PT104) và 1 dòng sai ThanhTien (PT107)',
        actions: [
          "INSERT INTO CHITIETTTDV VALUES ('PT104', 'DV003', 2, 60000), ('PT107', 'DV002', 5, 100005);",
        ],
      });
    }

    if (events.includes('UPDATE')) {
      scenarios.push({
        category: 'Tự sinh UPDATE hợp lệ khác phiếu',
        label: 'UPDATE hợp lệ trên PT102 (DV002 giá 20,000 x 5 = 100,000)',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 5, ThanhTien = 100000 WHERE MaPTT = 'PT102' AND MADV = 'DV002';"],
      });
      scenarios.push({
        category: 'Tự sinh UPDATE lệch biên -1 VNĐ',
        label: 'UPDATE lệch biên -1 trên PT102 (20,000 x 5 nhưng ghi 99,999)',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 5, ThanhTien = 99999 WHERE MaPTT = 'PT102' AND MADV = 'DV002';"],
      });
      scenarios.push({
        category: 'Tự sinh UPDATE lệch biên +1 VNĐ',
        label: 'UPDATE lệch biên +1 trên PT102 (20,000 x 5 nhưng ghi 100,001)',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 5, ThanhTien = 100001 WHERE MaPTT = 'PT102' AND MADV = 'DV002';"],
      });
      // Multi-row batch UPDATE (all valid)
      scenarios.push({
        category: 'Tự sinh UPDATE ĐA DÒNG hợp lệ',
        label: 'UPDATE cùng lúc mọi dòng dùng DV003 sang ChiSoDV = 2, ThanhTien = 60,000',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = 2, ThanhTien = 60000 WHERE MADV = 'DV003';"],
      });
      // Multi-row batch UPDATE (all invalid: change ChiSoDV without updating ThanhTien)
      scenarios.push({
        category: 'Tự sinh UPDATE ĐA DÒNG sai lệch',
        label: 'UPDATE tăng ChiSoDV thêm 1 trên PT102 nhưng giữ nguyên ThanhTien cũ',
        actions: ["UPDATE CHITIETTTDV SET ChiSoDV = ChiSoDV + 1 WHERE MaPTT = 'PT102';"],
      });
    }

    if (events.includes('DELETE')) {
      scenarios.push({
        category: 'Tự sinh DELETE đơn dòng khác phiếu',
        label: 'DELETE 1 dịch vụ (DV003 = 30,000) khỏi PT101',
        actions: ["DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT101' AND MADV = 'DV003';"],
      });
      // MULTI-ROW BATCH DELETE across 2 different bills at once!
      scenarios.push({
        category: 'Tự sinh DELETE ĐA DÒNG trên nhiều phiếu',
        label: 'DELETE cùng lúc DV004 khỏi cả 2 phiếu PT103 và PT104 trong 1 câu lệnh',
        actions: ["DELETE FROM CHITIETTTDV WHERE MADV = 'DV004' AND MaPTT IN ('PT103', 'PT104');"],
      });
      scenarios.push({
        category: 'Tự sinh DELETE rỗng toàn bộ chi tiết',
        label: 'DELETE sạch mọi dịch vụ của PT104 (kiểm tra tổng về 0, không bị NULL)',
        actions: ["DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT104';"],
      });
    }
  } else if (targetTable === 'CHITIETDT') {
    if (events.includes('INSERT')) {
      scenarios.push({
        category: 'Tự sinh INSERT đơn dòng khác đơn thuốc',
        label: 'INSERT thêm TH001 (15,000) vào đơn DT004',
        actions: ["INSERT INTO CHITIETDT VALUES ('DT004', 'TH001', 5, 15000);"],
      });
      // MULTI-ROW BATCH INSERT across 2 different prescriptions!
      scenarios.push({
        category: 'Tự sinh INSERT ĐA DÒNG trên 2 đơn thuốc',
        label: 'INSERT cùng lúc thuốc mới vào cả DT002 và DT004 trong 1 câu lệnh',
        actions: [
          "INSERT INTO CHITIETDT VALUES ('DT002', 'TH001', 10, 30000), ('DT004', 'TH002', 2, 50000);",
        ],
      });
    }
    if (events.includes('DELETE')) {
      scenarios.push({
        category: 'Tự sinh DELETE đơn dòng khác đơn thuốc',
        label: 'DELETE TH004 (60,000) khỏi đơn DT001',
        actions: ["DELETE FROM CHITIETDT WHERE MaDT = 'DT001' AND MaThuoc = 'TH004';"],
      });
      // MULTI-ROW BATCH DELETE across 2 different prescriptions!
      scenarios.push({
        category: 'Tự sinh DELETE ĐA DÒNG trên 2 đơn thuốc',
        label: 'DELETE cùng lúc TH004 khỏi cả DT001 và DT004 trong 1 câu lệnh',
        actions: ["DELETE FROM CHITIETDT WHERE MaThuoc = 'TH004' AND MaDT IN ('DT001', 'DT004');"],
      });
      scenarios.push({
        category: 'Tự sinh DELETE rỗng toàn bộ đơn thuốc',
        label: 'DELETE hết mọi chi tiết của DT001 (kiểm tra TriGiaDT = 0)',
        actions: ["DELETE FROM CHITIETDT WHERE MaDT = 'DT001';"],
      });
    }
  } else if (targetTable === 'LICHDIEN') {
    if (question.id === 'TRG_QLCS_2B') {
      // NgayDien > NgaySinh (CS04 born '1976-01-19', CS05 born '1975-08-19')
      scenarios.push({
        category: 'Tự sinh biên ngày sinh +1 ngày',
        label: 'INSERT NgayDien lớn hơn NgaySinh đúng 1 ngày (CS04: 1976-01-20 > 1976-01-19)',
        actions: ["INSERT INTO LICHDIEN VALUES ('1976-01-20', 'CS04', 'BH01', N'Hà Nội', N'SK Thủ Đô');"],
      });
      scenarios.push({
        category: 'Tự sinh biên ngày sinh = 0 ngày',
        label: 'INSERT NgayDien trùng đúng NgaySinh (CS04: 1976-01-19 = 1976-01-19)',
        actions: ["INSERT INTO LICHDIEN VALUES ('1976-01-19', 'CS04', 'BH01', N'Hà Nội', N'SK Thủ Đô');"],
      });
      scenarios.push({
        category: 'Tự sinh biên ngày sinh -1 ngày',
        label: 'INSERT NgayDien nhỏ hơn NgaySinh 1 ngày (CS04: 1976-01-18 < 1976-01-19)',
        actions: ["INSERT INTO LICHDIEN VALUES ('1976-01-18', 'CS04', 'BH01', N'Hà Nội', N'SK Thủ Đô');"],
      });
      scenarios.push({
        category: 'Tự sinh ĐA DÒNG (1 đúng + 1 vi phạm ngày sinh)',
        label: 'INSERT 2 dòng cùng lúc: CS04 hợp lệ nhưng CS05 có NgayDien < NgaySinh',
        actions: [
          "INSERT INTO LICHDIEN VALUES ('2024-01-01', 'CS04', 'BH01', N'HCM', N'SK A'), ('1975-08-19', 'CS05', 'BH02', N'HCM', N'SK A');",
        ],
      });
      scenarios.push({
        category: 'Tự sinh UPDATE vi phạm biên ngày sinh',
        label: 'UPDATE lịch diễn có sẵn của CS01 về đúng ngày sinh 1960-07-15',
        actions: [
          "UPDATE LICHDIEN SET NgayDien = '1960-07-15' WHERE NgayDien = '2021-09-26' AND MaCS = 'CS01' AND MaBH = 'BH01';",
        ],
      });
    } else {
      // TRG_QLCS_2A: >= 2 songs per singer per concert day
      scenarios.push({
        category: 'Tự sinh biên 3 bài hát (> 2 bài)',
        label: 'INSERT cùng lúc 3 bài hát cho CS05 trong 1 ngày (kiểm tra không viết nhầm = 2)',
        actions: [
          "INSERT INTO LICHDIEN VALUES ('2024-09-02', 'CS05', 'BH01', N'HCM', N'SK 1'), ('2024-09-02', 'CS05', 'BH02', N'HCM', N'SK 1'), ('2024-09-02', 'CS05', 'BH03', N'HCM', N'SK 1');",
        ],
      });
      scenarios.push({
        category: 'Tự sinh xóa từ 3 bài xuống còn 2 bài (vẫn hợp lệ!)',
        label: 'Thêm 3 bài rồi xóa 1 bài (còn 2 bài -> phải được phép)',
        actions: [
          "INSERT INTO LICHDIEN VALUES ('2024-09-03', 'CS05', 'BH01', N'HCM', N'SK 1'), ('2024-09-03', 'CS05', 'BH02', N'HCM', N'SK 1'), ('2024-09-03', 'CS05', 'BH03', N'HCM', N'SK 1');",
          "DELETE FROM LICHDIEN WHERE NgayDien = '2024-09-03' AND MaCS = 'CS05' AND MaBH = 'BH03';",
        ],
      });
      scenarios.push({
        category: 'Tự sinh xóa toàn bộ lịch diễn của ca sĩ trong ngày (về 0 bài)',
        label: 'Xóa cả 2 bài của CS01 trong ngày 26/09/2021 (ca sĩ không còn diễn ngày đó -> hợp lệ)',
        actions: ["DELETE FROM LICHDIEN WHERE NgayDien = '2021-09-26' AND MaCS = 'CS01';"],
      });
    }
  }

  return scenarios;
}

/**
 * Execute one multi-action scenario on a clean DB with a trigger installed.
 * Returns { outcome: 'ACCEPTED' | 'REJECTED' | 'RUNTIME_ERROR', message, snap }
 */
async function executeTriggerScenario(schema, seedSql, triggerMeta, actions, allTableNames, SQLOverride) {
  const db = await createSandboxDb(SQLOverride);
  try {
    db.run(transpileTsqlToSqlite(schema.ddlSql));
    if (seedSql) {
      db.run(transpileTsqlToSqlite(seedSql));
    }

    if (triggerMeta.isNativeSqlite) {
      try {
        db.run(transpileTsqlToSqlite(triggerMeta.rawSql, { mergeAlter: false }));
      } catch (compileErr) {
        return { outcome: 'RUNTIME_ERROR', message: `Lỗi biên dịch Trigger: ${compileErr.message}` };
      }
    }

    for (const act of actions) {
      try {
        runDmlWithTrigger(db, triggerMeta, act);
      } catch (err) {
        const cls = classifySqlError(err, { allowUserRaiseAbort: triggerMeta.isNativeSqlite });
        if (cls.kind === 'CONSTRAINT_REJECT') {
          return {
            outcome: 'REJECTED',
            message: cls.message,
            snap: snapshotDatabase(db, allTableNames),
          };
        }
        return {
          outcome: 'RUNTIME_ERROR',
          message: cls.message,
        };
      }
    }

    return {
      outcome: 'ACCEPTED',
      message: 'Thực thi thành công',
      snap: snapshotDatabase(db, allTableNames),
    };
  } finally {
    db.close();
  }
}

/**
 * Main Entry: Multi-Oracle Differential Grading for TRIGGER Question.
 */
export async function gradeTriggerDifferential(question, schema, rawUserSql, SQLOverride = null) {
  if (!rawUserSql || !rawUserSql.trim()) {
    return {
      passed: false,
      status: 'Empty Error',
      summary: 'Bạn chưa nhập câu lệnh CREATE TRIGGER.',
      testResults: [],
    };
  }

  const userMeta = compileTriggerMeta(rawUserSql);
  if (!userMeta) {
    return {
      passed: false,
      status: 'Syntax Error',
      summary:
        'Cú pháp CREATE TRIGGER chưa hợp lệ. Hãy dùng chuẩn T-SQL (CREATE TRIGGER Ten ON Bang FOR INSERT/UPDATE/DELETE AS ...) hoặc chuẩn SQLite.',
      testResults: [],
    };
  }

  const oracleSqlList = getOracleTriggerSqls(question);
  const oracleMetas = oracleSqlList.map(compileTriggerMeta).filter(Boolean);
  const probes = extractDifferentialProbes(oracleSqlList, rawUserSql);
  const scenarios = generateTriggerScenarios(question, schema, oracleMetas, probes);
  const allTableNames = schema.tables.map((t) => t.name);

  // Track mismatches per Oracle candidate so multi-oracle questions pass if ANY valid Oracle matches 100% of scenarios!
  const oracleTrackers = oracleMetas.map((_, idx) => ({
    oracleIdx: idx,
    mismatches: [],
  }));

  for (let i = 0; i < scenarios.length; i++) {
    const sc = scenarios[i];
    const seed = sc.seedSql || schema.sampleSeedSql;

    const userRes = await executeTriggerScenario(
      schema,
      seed,
      userMeta,
      sc.actions,
      allTableNames,
      SQLOverride
    );

    // NEVER count runtime/syntax error inside trigger as "blocked properly"!
    if (userRes.outcome === 'RUNTIME_ERROR') {
      return {
        passed: false,
        status: 'Syntax / Runtime Error',
        summary: `Lỗi thực thi bên trong Trigger: ${userRes.message}`,
        counterexample: {
          title: `Lỗi code Trigger khi chạy: ${sc.label}`,
          sql: sc.actions.join('\n'),
          oracleBehavior: 'Thực thi an toàn (không lỗi cú pháp / tên cột)',
          userBehavior: `Lỗi Runtime: ${userRes.message}`,
          explanation:
            'Máy chấm phát hiện lỗi cú pháp hoặc sai tên bảng/cột bên trong thân Trigger (không được tính là chặn đúng).',
        },
        testResults: [
          {
            name: sc.label,
            passed: false,
            reason: userRes.message,
          },
        ],
        transpiledSql: rawUserSql.trim(),
      };
    }

    for (const tracker of oracleTrackers) {
      if (tracker.mismatches.length > 0) continue; // Already diverged from this Oracle

      const oracleRes = await executeTriggerScenario(
        schema,
        seed,
        oracleMetas[tracker.oracleIdx],
        sc.actions,
        allTableNames,
        SQLOverride
      );

      if (userRes.outcome !== oracleRes.outcome) {
        tracker.mismatches.push({
          scenarioIndex: i,
          scenario: sc,
          oracleRes,
          userRes,
          kind: 'OUTCOME_MISMATCH',
        });
        continue;
      }

      // Both ACCEPTED or both REJECTED -> compare observable database state across ALL tables!
      const snapDiff = compareSnapshots(userRes.snap, oracleRes.snap, allTableNames);
      if (!snapDiff.passed) {
        tracker.mismatches.push({
          scenarioIndex: i,
          scenario: sc,
          oracleRes,
          userRes,
          kind: 'STATE_MISMATCH',
          snapDiff,
        });
      }
    }

    // Early exit only if ALL Oracles have diverged!
    if (oracleTrackers.every((t) => t.mismatches.length > 0)) {
      break;
    }
  }

  const matchedOracle = oracleTrackers.find((t) => t.mismatches.length === 0);
  if (matchedOracle) {
    return {
      passed: true,
      status: 'Accepted',
      summary: `Xuất sắc! Hành vi và dữ liệu sau thực thi của Trigger khớp 100% với đáp án chuẩn qua ${scenarios.length} tình huống (đơn dòng, đa dòng cùng lúc, biên & xóa rỗng).`,
      testResults: [
        {
          name: `Test cơ sở (${question.triggerTests?.length || 0} tình huống)`,
          passed: true,
          reason: 'Khớp hoàn toàn trạng thái giao dịch và dữ liệu.',
        },
        {
          name: `Kiểm thử vi sai đơn dòng, đa dòng (Batch) & biên (${scenarios.length - (question.triggerTests?.length || 0)} tình huống)`,
          passed: true,
          reason: 'Đồng nhất dữ liệu tất cả các bảng sau mọi thao tác.',
        },
      ],
      transpiledSql: rawUserSql.trim(),
    };
  }

  // Pick the Oracle that survived the furthest (closest school of thought to student's intent) to show the most helpful counterexample!
  oracleTrackers.sort((a, b) => b.mismatches[0].scenarioIndex - a.mismatches[0].scenarioIndex);
  const bestFail = oracleTrackers[0].mismatches[0];
  const sc = bestFail.scenario;

  if (bestFail.kind === 'OUTCOME_MISMATCH') {
    const oTxt =
      bestFail.oracleRes.outcome === 'ACCEPTED'
        ? 'CHO PHÉP giao dịch thành công'
        : 'CHẶN & ROLLBACK giao dịch vi phạm';
    const uTxt =
      bestFail.userRes.outcome === 'ACCEPTED'
        ? 'CHO PHÉP (Không chặn dữ liệu vi phạm!)'
        : 'CHẶN & ROLLBACK (Chặn nhầm giao dịch hợp lệ!)';

    return {
      passed: false,
      status: 'Wrong Answer',
      summary: `Sai hành vi tại [${sc.label}]: Đáp án chuẩn ${oTxt}, nhưng Trigger của bạn ${uTxt}.`,
      counterexample: {
        title: `Phản ví dụ tìm được (${sc.category})`,
        focus: sc.label,
        sql: sc.actions.join('\n'),
        oracleBehavior: oTxt,
        userBehavior: uTxt,
        explanation:
          bestFail.userRes.outcome === 'ACCEPTED'
            ? 'Trigger của bạn chưa bắt được trường hợp vi phạm này (kiểm tra điều kiện IF EXISTS, dấu so sánh biên hoặc sự kiện FOR INSERT/UPDATE/DELETE).'
            : 'Trigger của bạn chặn nhầm thao tác hợp lệ (kiểm tra xem điều kiện kiểm tra có bị ngược dấu hoặc thiếu xử lý đa dòng không).',
      },
      testResults: [
        ...(bestFail.scenarioIndex > 0
          ? [
              {
                name: `Đã vượt qua ${bestFail.scenarioIndex} tình huống trước đó`,
                passed: true,
                reason: 'Khớp đáp án chuẩn.',
              },
            ]
          : []),
        {
          name: `Phản ví dụ: ${sc.label}`,
          passed: false,
          reason: `Chuẩn: ${oTxt} ≠ Bạn: ${uTxt}`,
        },
      ],
      transpiledSql: rawUserSql.trim(),
    };
  }

  // STATE_MISMATCH (both accepted, but resulting table data differed — e.g. scalar variable missed 2nd row, or NULL instead of 0!)
  const diff = bestFail.snapDiff;
  return {
    passed: false,
    status: 'Wrong Answer',
    summary: `Sai dữ liệu sau khi Trigger chạy tại [${sc.label}]: ${diff.reason}`,
    counterexample: {
      title: `Phản ví dụ sai lệch dữ liệu (${sc.category})`,
      focus: `${sc.label} → Bảng ${diff.table}`,
      sql: sc.actions.join('\n'),
      oracleBehavior: `Bảng ${diff.table} được cập nhật đầy đủ, chính xác`,
      userBehavior: diff.reason,
      explanation:
        'Gợi ý: Kiểm tra xem bạn có dùng biến đơn (@var) khiến Trigger bỏ sót dòng khi INSERT/UPDATE/DELETE nhiều dòng cùng lúc, quên ISNULL(SUM(...), 0) khi xóa hết chi tiết, hoặc viết sai sự kiện Trigger không.',
    },
    testResults: [
      ...(bestFail.scenarioIndex > 0
        ? [
            {
              name: `Đã vượt qua ${bestFail.scenarioIndex} tình huống trước đó`,
              passed: true,
              reason: 'Khớp đáp án chuẩn.',
            },
          ]
        : []),
      {
        name: `Phản ví dụ dữ liệu: ${sc.label}`,
        passed: false,
        reason: diff.reason,
        expected: diff.oracleTable,
        actual: diff.userTable,
      },
    ],
    transpiledSql: rawUserSql.trim(),
  };
}
