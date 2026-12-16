# Vật lí THPT — Học tập & Luyện thi chuẩn GDPT mới

Ứng dụng web học tập môn **Vật lí THPT (Lớp 10, 11, 12)** miễn phí 100%, chạy hoàn toàn trên trình duyệt (không cần backend), hiển thị công thức Toán – Vật lí sắc nét bằng **KaTeX**.

🔗 **Truy cập trực tuyến:** https://nguyenhuuthinhln-hihi.github.io/Vat-Li-THPT/

## Tính năng nổi bật

1. **Kho kiến thức & Công thức (Lớp 10, 11, 12):**
   - Phân cấp Khối → Chương → Bài học theo chương trình GDPT mới.
   - Tóm tắt lý thuyết trọng tâm, bảng công thức chuẩn LaTeX kèm đại lượng & đơn vị SI, lưu ý tránh sai sót và ví dụ minh họa có lời giải chi tiết.
   - Tìm kiếm nhanh theo tên bài/từ khóa/công thức, đánh dấu bài học quan trọng (Bookmark) và theo dõi bài đã học.
2. **Luyện đề & Thi thử chuẩn cấu trúc Bộ GD&ĐT (từ 2025):**
   - Hỗ trợ đủ 3 phần: Trắc nghiệm 4 lựa chọn (A/B/C/D), Trắc nghiệm Đúng/Sai 4 ý (a, b, c, d), và Trả lời ngắn (chấp nhận dấu chấm và dấu phẩy thập phân, có dung sai).
   - 2 chế độ: **Luyện tập** (xem đáp án và lời giải ngay từng câu) và **Thi thử** (đồng hồ đếm ngược, bảng trạng thái câu đã làm / chưa làm / gắn cờ xem lại).
3. **Up đề & Tạo đề tự động:**
   - **Nhập nhanh từ văn bản (Smart Parser):** Dán văn bản đề thi với `Câu 1:`, `A.`, `*B.`, `Lời giải:` và xem trước trực tiếp.
   - **Tải lên file `.txt` / `.json`** kèm nút tải sẵn file mẫu chuẩn.
   - **Soạn thủ công từng câu** có xem trước công thức LaTeX theo thời gian thực.
4. **Chấm điểm tự động & Theo dõi tiến độ:**
   - Chấm điểm chuẩn thang 10 theo quy tắc từng dạng câu hỏi.
   - **Sổ tay câu làm sai:** Tự gom câu sai và hỗ trợ bấm "Ôn lại các câu sai ngay".
   - **Dashboard cá nhân:** Biểu đồ điểm số theo thời gian, lịch sử làm bài, tiến độ theo khối lớp, hỗ trợ Light/Dark mode và Xuất/Nhập sao lưu dữ liệu `.json`.

## Phát triển cục bộ

```bash
npm install
npm run dev
```

## Build & Triển khai

```bash
npx tsc --noEmit
npm run build
```

Ứng dụng được cấu hình sẵn `base: '/Vat-Li-THPT/'` và workflow GitHub Actions tại `.github/workflows/deploy.yml` để tự động triển khai lên GitHub Pages.
