# UIT SQL Master — Luyện & Nộp SQL Theo Dạng Đề Thi CSDL (2022–2026)

Ứng dụng web tự ôn luyện và chấm điểm tự động **108 câu hỏi SQL thực tế** trích từ **15 đề thi Thực hành & Cuối kỳ môn Cơ sở dữ liệu (UIT – Khoa HTTT)** giai đoạn **2022–2026**.

## Cách khởi chạy nhanh (Không cần cài Node.js hay SQL Server)

- **Cách 1 (1-Click trên Windows):** Nhấp đúp vào file `start.bat`.
- **Cách 2 (Dòng lệnh):**
  ```powershell
  cd C:\Users\Qui\.gemini\antigravity\scratch\uit-sql-practice
  python -m http.server 5173
  ```
  Sau đó mở trình duyệt tại địa chỉ `http://localhost:5173`.

## Tính năng nổi bật

- **100% Chạy trực tiếp trên trình duyệt (`sql.js` WebAssembly):** Không cần cài đặt Backend hay SQL Server.
- **Bộ biên dịch tương thích T-SQL → SQLite (`src/engine/tsqlTranspiler.js`):** Hỗ trợ gõ trực tiếp cú pháp chuẩn UIT như `N'chuỗi tiếng Việt'`, `SELECT TOP 1 WITH TIES`, `>= ALL (...)`, `<= ALL (...)`, `YEAR()`, `MONTH()`, `DAY()`, `ISNULL()`, định dạng ngày `DD/MM/YYYY`, `ALTER TABLE ... ADD CONSTRAINT CHECK (...)` và giả lập bảng ảo `inserted` / `deleted` cho `CREATE TRIGGER`.
- **Phân chia bài tập theo 9 Dạng câu SQL cốt lõi:**
  1. **Dạng 1 (DDL):** Tạo bảng, khóa chính đơn/tổ hợp & khóa ngoại (`4 bài`)
  2. **Dạng 2 (CHECK):** Ràng buộc miền giá trị khoảng số, `IN`, so sánh ngày (`12 câu`)
  3. **Dạng 3 (TRIGGER):** Ràng buộc toàn vẹn liên bảng & thuộc tính dẫn xuất (`8 câu`)
  4. **Dạng 4 (JOIN / ORDER BY):** Kết nhiều bảng, lọc điều kiện & sắp xếp (`24 câu`)
  5. **Dạng 5 (INTERSECT / EXCEPT):** Phép toán tập hợp Giao & Hiệu (`15 câu`)
  6. **Dạng 6 (GROUP BY / LEFT JOIN):** Thống kê gom nhóm & từ khóa *"Với mỗi..."* (`13 câu`)
  7. **Dạng 7 (Phép chia):** Truy vấn *"Tất cả"* – Relational Division (`15 câu`)
  8. **Dạng 8 (Cực trị & Lồng 2 tầng):** Tìm nhiều nhất/ít nhất đồng hạng, cực trị theo nhóm (`15 câu`)
  9. **Dạng 9 (Capacity Matching):** Đối chiếu thống kê thực tế với ngưỡng lưu trữ (`2 câu`)
- **7 Lược đồ CSDL thực tế:** `QLPT` (Phòng trọ), `QLKB` (Khám bệnh), `QLCS` (Ca sĩ), `QLTHUE` (Thuế TNCN 25–26), `QLVMB` (Vé máy bay 24–25), `QLNCKH` (Nghiên cứu KH 23–24), `QLCH` (Căn hộ trả góp 22–23).
- **Lưu tiến độ cá nhân:** Lưu tự động trên `localStorage`, hỗ trợ xuất/nhập file `.json`.
