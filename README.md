# TCL Vietnam – Hệ thống bình chọn văn nghệ trực tiếp

## Chức năng
- 8 đội; quản trị viên sửa tên đội, tiết mục và bộ phận.
- Khán giả mở trang bình chọn bằng QR (tương thích trình duyệt trong WeChat).
- Mỗi lần gửi phiếu chọn đúng 1 đội; không giới hạn số lần gửi theo yêu cầu hiện tại.
- Bảng LED cập nhật trực tiếp qua Socket.IO.
- Mở/đóng bình chọn; đặt lại phiếu; lưu dữ liệu vào `data.json`.

## Chạy thử trên máy tính
Yêu cầu Node.js 18 trở lên.
```bash
npm install
ADMIN_PASSWORD="doi-mat-khau-cua-ban" npm start
```
Mở:
- Trang bình chọn: `http://localhost:3000/`
- Quản trị: `http://localhost:3000/admin.html`
- Màn hình LED: `http://localhost:3000/led.html`

Mật khẩu mặc định khi không cấu hình biến môi trường là `TCL2027`. Hãy đổi trước khi dùng thật.

## Triển khai cho khán giả quét WeChat
Ứng dụng cần được đưa lên máy chủ có HTTPS và tên miền công khai (Render, Railway, VPS hoặc máy chủ nội bộ có đường hầm HTTPS). Sau khi deploy:
1. Mở `https://TEN-MIEN/admin.html`.
2. Nhập mật khẩu quản trị.
3. QR trong trang quản trị tự tạo theo tên miền đang chạy.
4. Mở `https://TEN-MIEN/led.html` trên máy tính nối LED.
5. Chiếu QR cho khán giả quét bằng WeChat.
6. Nhấn “Mở bình chọn”; theo dõi số phiếu trực tiếp; sau cùng nhấn “Đóng bình chọn”.

## Lưu ý quan trọng
- Phiên bản này thực hiện đúng cấu hình “không giới hạn lượt gửi”; một thiết bị/người có thể gửi nhiều phiếu. Mỗi lần gửi chỉ chọn một đội.
- Hệ thống hiện không xác thực danh tính WeChat, không chống spam và chưa giới hạn tốc độ gửi. Nếu cần mỗi tài khoản WeChat chỉ được 1 phiếu, phải bổ sung OAuth/Mini Program và cấu hình tài khoản nền tảng phù hợp.
- Với sự kiện đông người, nên dùng dịch vụ hosting hỗ trợ WebSocket và lưu trữ dữ liệu bền vững. `data.json` phù hợp bản chạy thử/đơn máy; triển khai quy mô lớn nên chuyển sang database.
- Đổi mật khẩu mặc định trước khi đưa lên Internet. Không công khai trang quản trị hoặc mật khẩu.
