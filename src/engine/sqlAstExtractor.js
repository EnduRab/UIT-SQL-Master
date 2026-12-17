/**
 * White-box SQL Feature, Constant & Boundary Extractor
 * Extracts numbers, strings, dates, years, and identifiers from both Oracle SQL and Student SQL
 * so differential scenario generators probe exact boundary values (c - eps, c, c + eps) and strange user conditions.
 */

import { maskStringsAndComments, parseFlexibleDate } from './tsqlTranspiler.js';

/**
 * Shift an ISO date string 'YYYY-MM-DD' (or 'YYYY-MM-DD HH:MM:SS') by deltaDays.
 */
export function shiftIsoDate(isoStr, deltaDays) {
  const parsed = parseFlexibleDate(isoStr);
  if (!parsed) return isoStr;
  const hasTime = isoStr.includes(':');
  const timeTail = hasTime ? isoStr.slice(10) : '';
  const dt = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + deltaDays));
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}${timeTail}`;
}

/**
 * Strip DDL type declarations like char(5), nvarchar(50), decimal(10,2) and RAISERROR(..., 16, 1)
 * before scanning numeric constants so type lengths don't pollute domain boundary probes.
 */
function stripTypeLengthsAndErrorCodes(maskedSql) {
  let s = maskedSql;
  s = s.replace(/\b(?:N?VARCHAR|NVACHAR|N?CHAR|DECIMAL|NUMERIC|FLOAT|DATETIME2)\s*\(\s*\d+(?:\s*,\s*\d+)?\s*\)/gi, ' ');
  s = s.replace(/\bRAISERROR\s*\([^)]*\)/gi, ' ');
  s = s.replace(/\bTOP\s*\(?\s*\d+\s*\)?(?:\s+WITH\s+TIES)?/gi, ' ');
  return s;
}

/**
 * Extract constants, dates, years, strings, and column identifiers from one SQL string.
 */
export function extractSingleSqlTokens(rawSql) {
  if (!rawSql || !rawSql.trim()) {
    return { numbers: [], strings: [], dates: [], years: [], identifiers: [] };
  }

  const { masked, strings: rawQuotedStrings } = maskStringsAndComments(rawSql);

  const strings = [];
  const dates = [];
  const years = new Set();

  for (const q of rawQuotedStrings) {
    // Strip surrounding single quotes and unescape ''
    const val = q.slice(1, -1).replace(/''/g, "'");
    const parsedDate = parseFlexibleDate(val);
    if (
      parsedDate &&
      /^(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/.test(
        val.trim()
      )
    ) {
      dates.push(parsedDate.iso);
      if (parsedDate.year >= 1900 && parsedDate.year <= 2100) {
        years.add(parsedDate.year);
      }
    } else {
      strings.push(val);
    }
  }

  const cleanedForNums = stripTypeLengthsAndErrorCodes(masked);
  const numbersSet = new Set();
  // Match signed or unsigned numbers not attached to identifiers (like __UIT_STR_0__ or PT001)
  const numRegex = /(?:^|[^A-Za-z0-9_])(-?\d+(?:\.\d+)?)(?![A-Za-z0-9_])/g;
  let m;
  while ((m = numRegex.exec(cleanedForNums)) !== null) {
    const num = Number(m[1]);
    if (Number.isFinite(num)) {
      numbersSet.add(num);
      if (Number.isInteger(num) && num >= 1940 && num <= 2035) {
        years.add(num);
      }
    }
  }

  // Identifiers
  const SQL_STOPWORDS = new Set([
    'SELECT', 'DISTINCT', 'FROM', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS',
    'ON', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'TOP', 'WITH', 'TIES',
    'LIMIT', 'OFFSET', 'INTERSECT', 'EXCEPT', 'UNION', 'ALL', 'ANY', 'SOME', 'EXISTS', 'NOT',
    'IN', 'BETWEEN', 'AND', 'OR', 'IS', 'NULL', 'LIKE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
    'AS', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ISNULL', 'IFNULL', 'COALESCE', 'YEAR', 'MONTH',
    'DAY', 'RANK', 'DENSE_RANK', 'ROW_NUMBER', 'OVER', 'PARTITION', 'CREATE', 'ALTER', 'DROP',
    'TABLE', 'DATABASE', 'USE', 'GO', 'CONSTRAINT', 'CHECK', 'PRIMARY', 'FOREIGN', 'KEY',
    'REFERENCES', 'UNIQUE', 'DEFAULT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
    'TRIGGER', 'FOR', 'AFTER', 'BEFORE', 'INSTEAD', 'OF', 'BEGIN', 'ROLLBACK', 'TRAN',
    'TRANSACTION', 'RAISERROR', 'THROW', 'DECLARE', 'IF', 'INSERTED', 'DELETED', 'NEW', 'OLD',
    'CHAR', 'VARCHAR', 'NVARCHAR', 'NVACHAR', 'TEXT', 'INT', 'INTEGER', 'FLOAT', 'REAL',
    'MONEY', 'NUMERIC', 'SMALLDATETIME', 'DATETIME', 'BIT',
  ]);

  const idSet = new Set();
  const idRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\b/g;
  while ((m = idRegex.exec(masked)) !== null) {
    const tok = m[1];
    if (tok.startsWith('__UIT_STR_')) continue;
    if (!SQL_STOPWORDS.has(tok.toUpperCase())) {
      idSet.add(tok);
    }
  }

  return {
    numbers: [...numbersSet].sort((a, b) => a - b),
    strings: [...new Set(strings)],
    dates: [...new Set(dates)],
    years: [...years].sort((a, b) => a - b),
    identifiers: [...idSet],
  };
}

/**
 * Combine extracted tokens across Oracle SQL(s) and User SQL, and compute targeted boundary probe sets!
 */
export function extractDifferentialProbes(oracleSqlList, userSql) {
  const oracleList = Array.isArray(oracleSqlList) ? oracleSqlList : [oracleSqlList];
  const oracleTokens = oracleList.map(extractSingleSqlTokens);
  const userTokens = extractSingleSqlTokens(userSql);

  const allNumbers = new Set();
  const oracleStrings = new Set();
  const allStrings = new Set();
  const allDates = new Set();
  const allYears = new Set();
  const allIdentifiers = new Set();

  for (const ot of oracleTokens) {
    ot.numbers.forEach((x) => allNumbers.add(x));
    ot.strings.forEach((x) => {
      oracleStrings.add(x);
      allStrings.add(x);
    });
    ot.dates.forEach((x) => allDates.add(x));
    ot.years.forEach((x) => allYears.add(x));
    ot.identifiers.forEach((x) => allIdentifiers.add(x));
  }

  const userOnlyNumbers = [];
  const userOnlyStrings = [];

  for (const x of userTokens.numbers) {
    if (!allNumbers.has(x)) userOnlyNumbers.push(x);
    allNumbers.add(x);
  }
  for (const x of userTokens.strings) {
    if (!oracleStrings.has(x)) userOnlyStrings.push(x);
    allStrings.add(x);
  }
  userTokens.dates.forEach((x) => allDates.add(x));
  userTokens.years.forEach((x) => allYears.add(x));
  userTokens.identifiers.forEach((x) => allIdentifiers.add(x));

  const sortedNums = [...allNumbers].sort((a, b) => a - b);

  // Build integer boundary probe values: {c-1, c, c+1}, midpoints, 0, -1
  const intProbeSet = new Set([-1, 0, 1]);
  for (let i = 0; i < sortedNums.length; i++) {
    const c = sortedNums[i];
    const base = Math.round(c);
    intProbeSet.add(base - 1);
    intProbeSet.add(base);
    intProbeSet.add(base + 1);
    // Also add scaled probes if user made a 10x / 0.1x zero-count typo (e.g. 2000000 vs 20000000)
    if (Math.abs(base) >= 100) {
      intProbeSet.add(base - 10);
      intProbeSet.add(base + 10);
    }
    if (i + 1 < sortedNums.length) {
      const mid = Math.round((c + sortedNums[i + 1]) / 2);
      intProbeSet.add(mid);
    }
  }

  // Build float boundary probe values: {c-1, c-0.01, c-0.001, c, c+0.001, c+0.01, c+1}, midpoints
  const floatProbeSet = new Set([-1, -0.01, 0, 0.01, 1]);
  for (let i = 0; i < sortedNums.length; i++) {
    const c = sortedNums[i];
    floatProbeSet.add(Number((c - 1).toFixed(4)));
    floatProbeSet.add(Number((c - 0.05).toFixed(4)));
    floatProbeSet.add(Number((c - 0.001).toFixed(4)));
    floatProbeSet.add(Number(c.toFixed(4)));
    floatProbeSet.add(Number((c + 0.001).toFixed(4)));
    floatProbeSet.add(Number((c + 0.05).toFixed(4)));
    floatProbeSet.add(Number((c + 1).toFixed(4)));
    if (i + 1 < sortedNums.length) {
      floatProbeSet.add(Number(((c + sortedNums[i + 1]) / 2).toFixed(4)));
    }
  }

  // Build string probes: exact strings from both sides, case variants, whitespace variants, bogus string
  const stringProbeSet = new Set(['', '__GIA_TRI_LA__']);
  for (const s of allStrings) {
    stringProbeSet.add(s);
    if (s.length > 0) {
      stringProbeSet.add(s.toLowerCase());
      stringProbeSet.add(s.toUpperCase());
      stringProbeSet.add(`${s}_sai`);
    }
  }

  // Build date probes: exact dates +-1 day, plus year boundaries
  const dateProbeSet = new Set(['2024-01-01', '2024-06-15', '2024-12-31']);
  for (const d of allDates) {
    dateProbeSet.add(shiftIsoDate(d, -1));
    dateProbeSet.add(d);
    dateProbeSet.add(shiftIsoDate(d, 1));
  }
  for (const y of allYears) {
    dateProbeSet.add(`${y - 1}-12-31`);
    dateProbeSet.add(`${y}-01-01`);
    dateProbeSet.add(`${y}-06-15`);
    dateProbeSet.add(`${y}-12-31`);
    dateProbeSet.add(`${y + 1}-01-01`);
  }

  return {
    numbers: sortedNums,
    userOnlyNumbers,
    strings: [...allStrings],
    oracleStrings: [...oracleStrings],
    userOnlyStrings,
    dates: [...allDates],
    years: [...allYears],
    identifiers: [...allIdentifiers],
    intProbes: [...intProbeSet].sort((a, b) => a - b),
    floatProbes: [...floatProbeSet].sort((a, b) => a - b),
    stringProbes: [...stringProbeSet],
    dateProbes: [...dateProbeSet].sort(),
  };
}
