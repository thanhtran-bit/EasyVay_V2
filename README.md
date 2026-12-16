# EasyVay

App tính trả góp mua xe, created by JustThanh.

## Tính năng
- **Tính:** tiền trả từng tháng, tổng lãi, biểu đồ và lịch trả nợ.
- **So sánh:** gói đang nhập với hai gói tự điền.
- **Trả trước:** số tiền tiết kiệm sau khi trừ phí.
- **Báo giá:** đọc tin nhắn của ngân hàng và điền vào khoản vay (chạy trên máy người dùng).
- **Đã lưu:** lưu khoản vay trong trình duyệt để xem lại.
- In hoặc lưu PDF, tải Excel, chia sẻ link kèm số liệu, góp ý và đánh giá, hướng dẫn từng ô.

## Chạy và đưa lên web
```
npm install
npm run dev
npm run build
```
Vercel tự build lại khi có thay đổi trên nhánh `main`. App không cần API key.

## Bật nhận góp ý qua email (làm một lần)
1. Sau khi web đã lên, mở web và gửi thử một góp ý. Lần đầu app có thể báo chưa gửi được.
2. Mở hộp thư nhận góp ý, tìm email của FormSubmit (xem cả mục Spam) và bấm kích hoạt.
3. Gửi thử lại. Từ đó góp ý sẽ về email.

Đổi email nhận: sửa `OWNER` trong `components/FeedbackModal.tsx`.
