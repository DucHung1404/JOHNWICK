# SOLARIS — Project Context (Bản cập nhật mới nhất)

## 1. Trạng thái Dự án
- **Tên dự án:** SoLaR1s — Explore Our Solar System.
- **Trạng thái:** Đã hoàn thiện toàn bộ tính năng cốt lõi (Core & Interactive). Đang trong giai đoạn đánh bóng (Polish) và chuẩn bị thuyết trình.
- **Phiên bản:** 2.0.0.
- **Môi trường:** Chạy trực tiếp trên trình duyệt qua `file://` (offline 100%). Tuyệt đối không cần server web.

## 2. Ràng buộc Cốt lõi (Không được phá vỡ)
- **Chỉ dùng Vanilla JS:** Không dùng React, Vue hay bất kỳ framework nào.
- **Kiến trúc IIFE:** Không dùng ES6 Modules (vì bị chặn CORS trên `file://`). Toàn bộ code dùng `(function() { ... })();` và gắn vào namespace toàn cục `window.SOLARIS`.
- **Xử lý Texture 3D:** 
  - Tuyệt đối không dùng đường dẫn file ảnh local cho Three.js trên `file://` (sẽ bị CORS).
  - Phải chuyển toàn bộ ảnh texture (hành tinh, vệ tinh, mặt trời) thành chuỗi **Base64** và lưu trong các file `js/data/*-texture.js` tương ứng.
- **Chạy Offline 100%:** Hình ảnh 2D dùng local (`images/`), ảnh 3D dùng Base64, không dùng CDN ngoài (trừ khi thực sự cần thiết và phải nhúng local).

## 3. Kiến trúc Hệ thống
- **Cấu trúc SPA:** Single Page Application với Hash Router (`#/planets/mars`).
- **Data-Driven:** Giao diện tự động render dựa trên dữ liệu. Thêm hành tinh mới = Thêm object vào `js/data/planets.js`.
- **Hệ thống Đa ngôn ngữ (i18n):**
  - `js/i18n.js`: Chứa từ điển UI và hàm `S.i18n.t('key')`. Đặc biệt có hàm `S.i18n.note()` để dịch các dòng ghi chú nhỏ (VD: "average", "retrograde").
  - `js/data/translations.js`: Chứa bản dịch cho dữ liệu khoa học (mô tả, sự thật, lịch sử).
- **Hệ thống 3D (Three.js):**
  - File `js/components/planet3D.js`: Nhận ID thiên thể, tự động load texture tương ứng (từ `textures.js`, `sun-texture.js`, hoặc `moon-textures.js`), tự động thêm Mây/Đèn ban đêm cho Trái Đất, Vành đai cho Sao Thổ, và khóa thủy triều cho Mặt Trăng.

## 4. Các Tính năng Đã hoàn thiện (Checklist)
- **Giao diện chung:**
  - Dark Theme (Cinematic Space), Starfield Canvas, hiệu ứng chuyển trang (View Transitions API).
  - Navbar có Dropdown Menu (Hành tinh, Vệ tinh...). Thanh Search thông minh (Ctrl + K). Nút chuyển ngôn ngữ Anh/Việt (🌐).
  - Nút "Quay lại" (Back) nổi ở góc dưới trái. Nút "Tiếp theo" (Next) ở góc trên phải và dưới cuối trang chi tiết.
- **Trang chủ (Home):**
  - Mô hình Hệ Mặt Trời 2D (Canvas) tương tác ở bên phải. Hiệu ứng gõ chữ (Typewriter).
- **Trang Chi tiết (Planet, Dwarf Planet, Moon, Mission):**
  - Mô hình 3D thực thụ (Three.js) có thể xoay bằng chuột.
  - Dữ liệu chuẩn NASA, có dịch tiếng Việt 100% (bao gồm cả các dòng note nhỏ).
- **Trang Lịch sử (History):**
  - Dòng thời gian (Timeline) trượt mượt mà, tự động đổi màu nền theo kỷ nguyên, có phần kết (Epilogue) 2022-2026.
- **Công cụ (Explore Hub):**
  - *Age Calculator & Weight Calculator:* Có tính năng Thêm/Xóa thiên thể khỏi danh sách tính toán.
  - *Comparison Lab:* So sánh kích thước trực quan.

## 5. Cấu trúc Thư mục Hiện tại
```text
solaris/
│
├── index.html
├── PROJECT_CONTEXT.md
│
├── images/                   # Ảnh 2D tĩnh (Hành tinh, Sứ mệnh, Logo...)
│   ├── LOGO/SoLaR1S.png
│   ├── planets/
│   ├── dwarf-planets/
│   ├── moons/
│   ├── missions/
│   └── sun/
│
├── textures/                 # (Dự phòng) Chứa file ảnh 2k/8k gốc nếu cần
│
├── css/
│   ├── main.css
│   ├── base/ (reset, variables, typography, fonts)
│   ├── components/ (nav, footer, button, hero, search, backButton, v.v.)
│   ├── pages/ (home, sun, planet, list, lab, labTools, missions)
│   └── utilities/ (layout, animations, polish)
│
├── js/
│   ├── namespace.js, i18n.js, router.js, main.js
│   ├── libs/ (three.min.js)
│   ├── utils/ (dom.js, format.js)
│   ├── data/ 
│   │   ├── sun.js, planets.js, dwarf-planets.js, moons.js, missions.js, history.js
│   │   ├── translations.js (Chữ)
│   │   ├── textures.js (Base64 Hành tinh)
│   │   ├── sun-texture.js (Base64 Mặt Trời)
│   │   └── moon-textures.js (Base64 Vệ tinh)
│   ├── components/ (nav, footer, starField, scrollReveal, planet3D, cosmicBackground, searchModal...)
│   ├── features/ (solarSystemModel.js, tiltEffect.js)
│   └── views/ (home, sun, planetDetail, moonDetail, missionDetail, historyView, explore, v.v.)