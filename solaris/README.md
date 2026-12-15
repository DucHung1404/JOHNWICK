# 🌌 SOLARIS — Explore Our Solar System

**SOLARIS** là một ứng dụng web tương tác (Single Page Application - SPA) được xây dựng nhằm mục đích giáo dục, mang đến trải nghiệm khám phá Hệ Mặt Trời đầy cảm hứng. Dự án được viết hoàn toàn bằng **HTML, CSS và Vanilla JavaScript** (không sử dụng framework hay thư viện bên ngoài) và có khả năng chạy **offline 100%** trực tiếp trên trình duyệt.

## ✨ Tính năng Nổi bật

- **Giao diện Premium (Cinematic Space):** Thiết kế Dark Theme hiện đại, hiệu ứng nền sao lấp lánh (Canvas), hiệu ứng nghiêng 3D (Tilt) và hiệu ứng cuộn trang mượt mà.
- **Đa ngôn ngữ (i18n):** Hỗ trợ chuyển đổi linh hoạt giữa **Tiếng Anh** và **Tiếng Việt** chỉ với một cú click, áp dụng cho cả giao diện lẫn toàn bộ dữ liệu khoa học.
- **Mô hình Hệ Mặt Trời Tương tác:** Mô phỏng quỹ đạo bằng HTML5 Canvas. Có hiệu ứng đổ bóng 3D, Mặt Trời đập nhịp, vành đai Sao Thổ, cho phép click để xem chi tiết hành tinh.
- **Công cụ Khám phá:**
  - *Comparison Lab:* So sánh trực quan kích thước thực tế của các hành tinh.
  - *Age Calculator:* Máy tính tuổi vũ trụ dựa trên chu kỳ quỹ đạo.
- **Dòng thời gian Lịch sử (History):** Timeline tương tác với hiệu ứng trượt và vệt sáng chạy theo tốc độ cuộn chuột.
- **Dữ liệu Chuẩn xác:** Toàn bộ thông số khoa học được kiểm chứng và trích xuất từ NASA, ESA và IAU.
- **Hoàn toàn Offline:** Tự động lưu trữ hình ảnh và dữ liệu cục bộ, không cần kết nối Internet hay server web.

## 🛠 Công nghệ Sử dụng

- **HTML5:** Cấu trúc Semantic, Canvas API.
- **CSS3:** Flexbox, CSS Grid, CSS Variables (Design System), `mix-blend-mode` (xử lý ảnh), `backdrop-filter` (hiệu ứng kính mờ).
- **Vanilla JavaScript (ES6+):**
  - Kiến trúc **IIFE** (Immediately Invoked Function Expression) + Global Namespace `window.SOLARIS` (để chạy qua `file://` mà không bị chặn CORS).
  - **Hash Router** tự viết để điều hướng SPA.
  - **IntersectionObserver** cho hiệu ứng Scroll Reveal.
  - **Data-Driven Architecture:** Giao diện tự động render dựa trên dữ liệu (Object/Array).

## 🚀 Hướng dẫn Cài đặt & Sử dụng

Vì dự án không sử dụng Build Tool hay Server, bạn có thể chạy trực tiếp:

1. Tải toàn bộ thư mục dự án về máy tính.
2. Nhấp đúp chuột vào file **`index.html`**.
3. Trình duyệt sẽ tự động mở trang web. (Khuyến nghị sử dụng Google Chrome, Microsoft Edge hoặc Safari để có hiệu năng và hiệu ứng tốt nhất).

*(Lưu ý: Không sử dụng các extension chặn quảng cáo quá khắt khe có thể ảnh hưởng đến một số hiệu ứng Canvas).*

## 📂 Cấu trúc Thư mục

```text
solaris/
│
├── index.html                # File khởi chạy duy nhất
├── README.md                 # Tài liệu hướng dẫn
├── PROJECT_CONTEXT.md        # Nhật ký kiến trúc dự án
│
├── assets/                   # Chứa fonts, icons (nếu có)
├── images/                   # Kho ảnh offline (Hành tinh, Mặt trăng, Sứ mệnh)
│
├── css/
│   ├── main.css              # File import toàn bộ CSS
│   ├── base/                 # Reset, Variables, Typography
│   ├── components/           # Style cho thẻ, nút, nav, hiệu ứng
│   ├── pages/                # Style riêng cho từng trang
│   └── utilities/            # Các class layout, hiệu ứng chung
│
├── js/
│   ├── namespace.js          # Khởi tạo window.SOLARIS
│   ├── router.js             # Bộ định tuyến Hash Router
│   ├── main.js               # Khởi chạy ứng dụng
│   ├── i18n.js               # Hệ thống Đa ngôn ngữ
│   ├── utils/                # Các hàm bổ trợ (DOM, Format)
│   ├── data/                 # Chứa toàn bộ dữ liệu (NASA) & Bản dịch
│   ├── components/           # Các UI Component tái sử dụng
│   ├── features/             # Logic Canvas, Tilt Effect
│   └── views/                # Giao diện của từng trang
│
└── docs/                     # Tài liệu về Data Schema và Nguồn dữ liệu