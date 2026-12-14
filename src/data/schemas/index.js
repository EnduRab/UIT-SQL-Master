import { QLCS_SCHEMA, QLPT_SCHEMA, QLKB_SCHEMA } from './practicalSchemas.js';
import { QLCH_SCHEMA, QLNCKH_SCHEMA } from './finalSchemas1.js';
import { QLVMB_SCHEMA, QLTHUE_SCHEMA } from './finalSchemas2.js';

export const SCHEMAS = [
  QLPT_SCHEMA,
  QLKB_SCHEMA,
  QLCS_SCHEMA,
  QLTHUE_SCHEMA,
  QLVMB_SCHEMA,
  QLNCKH_SCHEMA,
  QLCH_SCHEMA,
];

export const SCHEMA_MAP = Object.fromEntries(SCHEMAS.map((s) => [s.id, s]));

/**
 * 9 Core SQL Archetypes extracted across UIT IT004 exams (2022–2026)
 */
export const SQL_CATEGORIES = [
  {
    id: 'CAT_DDL',
    order: 1,
    group: 'Nhóm A: Cài đặt & Ràng buộc (Thực hành)',
    shortTitle: 'Dạng 1: Tạo bảng & Khóa (DDL)',
    title: 'Dạng 1: Tạo bảng, Khóa chính & Khóa ngoại (CREATE TABLE)',
    badgeColor: 'violet',
    description: 'Cài đặt lược đồ CSDL, kiểu dữ liệu, khóa chính đơn/tổ hợp và khóa ngoại tham chiếu.',
  },
  {
    id: 'CAT_CHECK',
    order: 2,
    group: 'Nhóm A: Cài đặt & Ràng buộc (Thực hành)',
    shortTitle: 'Dạng 2: Ràng buộc miền giá trị (CHECK)',
    title: 'Dạng 2: Ràng buộc miền giá trị trên 1 bảng (CHECK)',
    badgeColor: 'fuchsia',
    description: 'Ràng buộc khoảng số (BETWEEN), tập giá trị cố định (IN) và so sánh 2 cột ngày tháng cùng bảng.',
  },
  {
    id: 'CAT_TRIGGER',
    order: 3,
    group: 'Nhóm A: Cài đặt & Ràng buộc (Thực hành)',
    shortTitle: 'Dạng 3: Ràng buộc liên bảng (TRIGGER)',
    title: 'Dạng 3: Ràng buộc toàn vẹn liên bảng & Thuộc tính dẫn xuất (TRIGGER)',
    badgeColor: 'rose',
    description: 'Viết Trigger kiểm tra nghiệp vụ hoặc cập nhật thuộc tính tính toán (ThanhTien, SoTienDichVu, TriGiaDT) khi INSERT / UPDATE / DELETE.',
  },
  {
    id: 'CAT_JOIN',
    order: 4,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 4: Kết bảng, Lọc & Sắp xếp',
    title: 'Dạng 4: Kết nhiều bảng, Lọc điều kiện & Sắp xếp (JOIN / WHERE / ORDER BY)',
    badgeColor: 'sky',
    description: 'Kết 2–4 bảng, lọc theo chuỗi Unicode, khoảng giá trị, ngày/tháng/năm/giờ và sắp xếp trên 1 hoặc nhiều cột.',
  },
  {
    id: 'CAT_SET',
    order: 5,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 5: Phép Giao & Hiệu tập hợp',
    title: 'Dạng 5: Phép toán tập hợp – Giao & Hiệu (INTERSECT / EXCEPT / NOT EXISTS)',
    badgeColor: 'indigo',
    description: 'Bài toán "Cả hai / Đồng thời / Vừa A vừa B" (Giao) và "Có A nhưng không có B / Chưa từng" (Hiệu).',
  },
  {
    id: 'CAT_GROUP',
    order: 6,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 6: Gom nhóm & "Với mỗi..."',
    title: 'Dạng 6: Thống kê gom nhóm & Từ khóa "Với mỗi..." (GROUP BY / LEFT JOIN / HAVING)',
    badgeColor: 'emerald',
    description: 'Thống kê COUNT, SUM theo từng đối tượng (giữ cả nhóm có số lượng = 0 bằng LEFT JOIN) và lọc nhóm bằng HAVING.',
  },
  {
    id: 'CAT_DIVISION',
    order: 7,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 7: Phép chia ("Tất cả")',
    title: 'Dạng 7: Phép chia quan hệ – Từ khóa "Tất cả" (Relational Division)',
    badgeColor: 'amber',
    description: 'Dạng câu bắt buộc xuất hiện 100% mọi đề thi: tìm thực thể X có liên kết với TẤT CẢ thực thể Y thỏa điều kiện.',
  },
  {
    id: 'CAT_EXTREMA',
    order: 8,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 8: Cực trị & Lồng 2 tầng',
    title: 'Dạng 8: Tìm Cực trị, Đồng hạng & Truy vấn lồng nhiều tầng (WITH TIES / ALL / RANK)',
    badgeColor: 'orange',
    description: 'Câu điểm 9–10: tìm nhiều nhất/ít nhất (toàn bảng hoặc theo từng phòng) kết hợp lọc điều kiện gộp nhóm tầng 2.',
  },
  {
    id: 'CAT_CAPACITY',
    order: 9,
    group: 'Nhóm B: Truy vấn SELECT (Thực hành & Cuối kỳ)',
    shortTitle: 'Dạng 9: Đối chiếu ngưỡng tối đa',
    title: 'Dạng 9: Đối chiếu thống kê thực tế với ngưỡng thuộc tính lưu trữ (Capacity Matching)',
    badgeColor: 'teal',
    description: 'So sánh số lượng đặt/sử dụng thực tế từ bảng chi tiết với thuộc tính giới hạn tối đa (SLVeKT, SLVeToiDa).',
  },
];

export const CATEGORY_MAP = Object.fromEntries(SQL_CATEGORIES.map((c) => [c.id, c]));
