# Hướng dẫn đóng góp — TalentAI

Cảm ơn bạn đã quan tâm đến dự án! Dưới đây là hướng dẫn chi tiết để tham gia phát triển.

## 📋 Trước khi bắt đầu

1. Đảm bảo bạn đã đọc [README.md](./README.md)
2. Cài đặt môi trường phát triển theo hướng dẫn
3. Kiểm tra [Issues](../../issues) để xem có ai đang làm feature tương tự không

## 🔀 Quy trình làm việc

### 1. Fork & Clone

```bash
# Fork repo trên GitHub, sau đó:
git clone https://github.com/<your-username>/uxui-talentai.git
cd uxui-talentai
npm install
```

### 2. Tạo branch mới

```bash
# Luôn tạo branch từ main
git checkout main
git pull origin main
git checkout -b <type>/<ten-ngan-gon>
```

**Quy ước đặt tên branch:**

| Loại | Ví dụ |
|---|---|
| Tính năng mới | `feature/tao-cv-online` |
| Sửa lỗi | `fix/loi-dang-nhap-mobile` |
| Giao diện | `style/cap-nhat-header` |
| Tái cấu trúc | `refactor/tach-component` |
| Tài liệu | `docs/them-api-guide` |

### 3. Commit

Sử dụng [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: thêm chức năng lọc việc làm theo mức lương"
git commit -m "fix: sửa lỗi hiển thị avatar trên mobile"
git commit -m "style: cập nhật màu nền card việc làm"
git commit -m "docs: thêm hướng dẫn triển khai Docker"
```

### 4. Push & tạo Pull Request

```bash
git push origin <branch-name>
```

Tạo Pull Request trên GitHub với mô tả rõ ràng về thay đổi.

## 📐 Quy ước code

### TypeScript
- Sử dụng `interface` thay vì `type` khi có thể
- Tránh sử dụng `any`, ưu tiên khai báo type cụ thể
- Component React sử dụng function declaration

### Components
- Mỗi component lớn nằm trong 1 file riêng tại `src/components/`
- Component UI cơ bản đặt tại `src/components/ui/`
- Sử dụng Shadcn UI conventions cho component mới

### CSS / Styling
- Sử dụng Tailwind CSS utility classes
- Sử dụng CSS Variables cho theming (`--primary`, `--background`, ...)
- Đảm bảo responsive trên tất cả breakpoints

### API
- Tất cả API calls thông qua `src/lib/api/`
- Mỗi module API riêng biệt (auth, jobs, companies, ...)
- Sử dụng `apiRequest()` helper cho tất cả requests

## ✅ Checklist trước khi tạo PR

- [ ] Code chạy không lỗi (`npm run dev`)
- [ ] Build thành công (`npm run build`)
- [ ] Không có lỗi lint (`npm run lint`)
- [ ] Responsive trên mobile, tablet, desktop
- [ ] Đã test trên trình duyệt Chrome/Edge
- [ ] Commit message đúng quy ước
- [ ] Đã cập nhật README nếu thêm tính năng mới
