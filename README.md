# 🚀 TalentAI — Nền tảng tuyển dụng thông minh

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-15.5.9-black?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.1.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**TalentAI** là nền tảng website tuyển dụng hiện đại, kết nối ứng viên với nhà tuyển dụng một cách thông minh và hiệu quả.

[Bắt đầu](#-bắt-đầu-nhanh) · [Tính năng](#-tính-năng-chính) · [Cấu trúc](#-cấu-trúc-dự-án) · [Đóng góp](#-đóng-góp)

</div>

---

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Tính năng chính](#-tính-năng-chính)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Bắt đầu nhanh](#-bắt-đầu-nhanh)
- [Biến môi trường](#-biến-môi-trường)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [Hướng dẫn phát triển](#-hướng-dẫn-phát-triển)
- [Triển khai](#-triển-khai)
- [Đóng góp](#-đóng-góp)
- [Giấy phép](#-giấy-phép)

---

## 🎯 Giới thiệu

**TalentAI** là đồ án thực tập tốt nghiệp — xây dựng giao diện front-end cho một nền tảng tuyển dụng trực tuyến dành cho thị trường Việt Nam. Website hỗ trợ **3 vai trò người dùng** (Ứng viên, Nhà tuyển dụng, Quản trị viên) với các tính năng hiện đại như tìm kiếm việc làm, tạo CV online, quản lý ứng tuyển và dashboard quản trị.

### Đặc điểm nổi bật

- 🎨 **Giao diện hiện đại** — UI/UX premium với Shadcn UI, Framer Motion animation
- ⚡ **Hiệu suất cao** — Next.js 15 App Router + Turbopack cho tốc độ build cực nhanh
- 📱 **Responsive** — Tương thích hoàn hảo trên mọi thiết bị (Desktop, Tablet, Mobile)
- 🔐 **Xác thực đầy đủ** — Đăng nhập, đăng ký, quên mật khẩu, JWT token
- 🌐 **Hỗ trợ tiếng Việt** — Nội dung và URL thân thiện SEO bằng tiếng Việt

---

## ✨ Tính năng chính

### 👤 Phía Ứng viên (Candidate)
| Tính năng | Mô tả |
|---|---|
| 🏠 Trang chủ | Hero banner, danh mục ngành nghề, việc làm nổi bật, công ty hàng đầu |
| 🔍 Tìm việc làm | Tìm kiếm, lọc theo ngành nghề / địa điểm / mức lương |
| 📄 Chi tiết việc làm | Thông tin chi tiết, yêu cầu, phúc lợi, ứng tuyển trực tiếp |
| 📝 Tạo CV Online | Trình tạo CV kéo-thả, xuất PDF, nhiều mẫu template |
| 💼 Quản lý ứng tuyển | Theo dõi trạng thái hồ sơ đã nộp |
| 🏢 Xem công ty | Thông tin công ty, tin tuyển dụng, đánh giá |
| 📰 Blog / Cẩm nang | Bài viết hướng dẫn nghề nghiệp |
| 🔔 Thông báo | Nhận thông báo real-time |
| 👤 Tài khoản | Quản lý hồ sơ cá nhân |

### 🏢 Phía Nhà tuyển dụng (Employer)
| Tính năng | Mô tả |
|---|---|
| 📊 Dashboard | Thống kê tổng quan (tin đăng, ứng viên, lượt xem) |
| 📋 Quản lý tin tuyển dụng | Tạo / sửa / xóa tin tuyển dụng với Rich Text Editor |
| 👥 Quản lý ứng viên | Xem hồ sơ, lọc, thay đổi trạng thái ứng tuyển |
| 🏗️ Hồ sơ công ty | Thiết lập thông tin, logo, ảnh bìa công ty |
| 🤖 AI tìm ứng viên | Tìm kiếm ứng viên phù hợp bằng AI |

### 🛡️ Phía Quản trị viên (Admin)
| Tính năng | Mô tả |
|---|---|
| 📊 Dashboard | Thống kê toàn hệ thống (người dùng, việc làm, đơn ứng tuyển) |
| 👥 Quản lý người dùng | CRUD người dùng, phân quyền |
| 💼 Quản lý việc làm | Duyệt / ẩn tin tuyển dụng |
| 🏢 Quản lý công ty | Duyệt hồ sơ công ty |
| 📂 Quản lý danh mục | Quản lý ngành nghề, vị trí |
| 📄 Quản lý đơn ứng tuyển | Theo dõi toàn bộ đơn ứng tuyển |

---

## 🛠 Công nghệ sử dụng

### Core
| Công nghệ | Phiên bản | Mô tả |
|---|---|---|
| [Next.js](https://nextjs.org/) | 15.5.9 | React Framework với App Router & Turbopack |
| [React](https://react.dev/) | 19.1.0 | Thư viện UI |
| [TypeScript](https://www.typescriptlang.org/) | 5.9.3 | Type-safe JavaScript |

### Styling & UI
| Công nghệ | Mô tả |
|---|---|
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first CSS framework |
| [Shadcn UI](https://ui.shadcn.com/) | Bộ component Radix UI + Tailwind (New York style) |
| [Lucide React](https://lucide.dev/) | Bộ icon SVG hiện đại |
| [Framer Motion](https://www.framer.com/motion/) | Animation library |

### Chức năng
| Công nghệ | Mô tả |
|---|---|
| [Tiptap](https://tiptap.dev/) | Rich Text Editor (WYSIWYG) |
| [@dnd-kit](https://dndkit.com/) | Drag and Drop (cho CV Builder) |
| [html2canvas](https://html2canvas.hertzen.com/) + [jsPDF](https://artskydj.github.io/jsPDF/) | Xuất PDF |
| [react-hot-toast](https://react-hot-toast.com/) | Toast notifications |

---

## 🚀 Bắt đầu nhanh

### Yêu cầu hệ thống

- **Node.js** >= 18.x (khuyến nghị 22.x)
- **npm** >= 9.x
- **Git**

### Cài đặt

```bash
# 1. Clone repository
git clone https://github.com/<your-username>/uxui-talentai.git
cd uxui-talentai

# 2. Cài đặt dependencies
npm install

# 3. Tạo file biến môi trường
cp .env.example .env.local
# Hoặc tạo thủ công file .env.local (xem mục "Biến môi trường" bên dưới)

# 4. Chạy development server
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000) 🎉

### Các lệnh có sẵn

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy development server (Turbopack) |
| `npm run build` | Build production |
| `npm start` | Chạy production server |
| `npm run lint` | Kiểm tra lỗi ESLint |

---

## 🔐 Biến môi trường

Tạo file `.env.local` tại thư mục gốc với nội dung:

```env
# ===== API Configuration =====
# URL của Backend API (bắt buộc)
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# URL gốc của Backend (cho upload file, ảnh)
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

> **Lưu ý:** Frontend này cần kết nối với Backend API riêng (Node.js/Express hoặc tương đương) chạy tại port `5000`. Đảm bảo Backend đã được khởi động trước khi sử dụng các tính năng liên quan đến dữ liệu.

---

## 📁 Cấu trúc dự án

```
uxui-talentai/
├── public/                     # Static assets (favicon, SVG icons)
├── src/
│   ├── app/                    # 📄 Next.js App Router (Pages)
│   │   ├── layout.tsx          #    Root layout (fonts, providers)
│   │   ├── page.tsx            #    Trang chủ (/)
│   │   ├── globals.css         #    Global styles + CSS variables
│   │   ├── dang-nhap/          #    /dang-nhap — Đăng nhập
│   │   ├── dang-ky/            #    /dang-ky — Đăng ký ứng viên
│   │   ├── dang-ky-nha-tuyen-dung/ # /dang-ky-nha-tuyen-dung
│   │   ├── quen-mat-khau/      #    /quen-mat-khau — Quên mật khẩu
│   │   ├── reset-password/     #    /reset-password — Đặt lại mật khẩu
│   │   ├── viec-lam/           #    /viec-lam — Danh sách & chi tiết việc làm
│   │   ├── viec-lam-da-luu/    #    /viec-lam-da-luu — Việc đã lưu
│   │   ├── viec-lam-da-ung-tuyen/ # /viec-lam-da-ung-tuyen — Đã ứng tuyển
│   │   ├── cong-ty/            #    /cong-ty — Chi tiết công ty
│   │   ├── nganh-nghe/         #    /nganh-nghe — Việc làm theo ngành
│   │   ├── tao-cv/             #    /tao-cv — Tạo CV online
│   │   ├── tai-khoan/          #    /tai-khoan — Tài khoản cá nhân
│   │   ├── thong-bao/          #    /thong-bao — Thông báo
│   │   ├── blog/               #    /blog — Blog & bài viết
│   │   ├── cam-nang-cong-viec/ #    /cam-nang-cong-viec — Cẩm nang
│   │   ├── thiet-lap-nha-tuyen-dung/ # Thiết lập NTD
│   │   ├── employer/           #    /employer — Dashboard nhà tuyển dụng
│   │   │   ├── layout.tsx      #       Layout sidebar NTD
│   │   │   ├── page.tsx        #       Dashboard tổng quan
│   │   │   ├── jobs/           #       Quản lý tin tuyển dụng
│   │   │   ├── applications/   #       Quản lý đơn ứng tuyển
│   │   │   ├── company/        #       Hồ sơ công ty
│   │   │   └── setup/          #       Thiết lập ban đầu
│   │   └── admin/              #    /admin — Dashboard quản trị
│   │       ├── layout.tsx      #       Layout sidebar admin
│   │       ├── page.tsx        #       Dashboard tổng quan
│   │       ├── users/          #       Quản lý người dùng
│   │       ├── jobs/           #       Quản lý việc làm
│   │       ├── companies/      #       Quản lý công ty
│   │       ├── categories/     #       Quản lý danh mục
│   │       └── applications/   #       Quản lý đơn ứng tuyển
│   │
│   ├── components/             # 🧩 React Components
│   │   ├── ui/                 #    Shadcn UI primitives (Button, Card, Dialog...)
│   │   ├── providers/          #    AuthProvider, ToastProvider
│   │   ├── Header.tsx          #    Header + Navigation + MegaMenu
│   │   ├── Footer.tsx          #    Footer
│   │   ├── Hero.tsx            #    Hero banner trang chủ
│   │   ├── JobCard.tsx         #    Card việc làm
│   │   ├── JobList.tsx         #    Danh sách việc làm
│   │   ├── JobDetail.tsx       #    Chi tiết việc làm
│   │   ├── CVBuilder.tsx       #    Trình tạo CV (drag & drop)
│   │   ├── CompanyDetail.tsx   #    Chi tiết công ty
│   │   ├── BlogCard.tsx        #    Card bài viết
│   │   ├── BlogList.tsx        #    Danh sách bài viết
│   │   ├── BlogDetail.tsx      #    Chi tiết bài viết
│   │   ├── RichTextEditor.tsx  #    Tiptap WYSIWYG editor
│   │   ├── AISearchCandidates.tsx # Tìm ứng viên bằng AI
│   │   ├── ApplicationDialog.tsx  # Dialog ứng tuyển
│   │   ├── UserLoginForm.tsx   #    Form đăng nhập
│   │   ├── UserRegisterForm.tsx#    Form đăng ký
│   │   └── ...                 #    Các component khác
│   │
│   ├── contexts/               # 🔄 React Context
│   │   └── AuthContext.tsx     #    Context quản lý xác thực
│   │
│   ├── hooks/                  # 🪝 Custom Hooks
│   │   └── use-toast.ts       #    Hook toast notification
│   │
│   └── lib/                    # 📚 Utilities & API Services
│       ├── utils.ts            #    Utility functions (cn, etc.)
│       ├── toast.ts            #    Toast configuration
│       └── api/                #    API service layer
│           ├── config.ts       #    API config, base fetch, auth helpers
│           ├── index.ts        #    Export tất cả API services
│           ├── auth.ts         #    Auth API (login, register, verify)
│           ├── jobs.ts         #    Jobs API
│           ├── companies.ts    #    Companies API
│           ├── applications.ts #    Applications API
│           ├── users.ts        #    Users API
│           ├── admin.ts        #    Admin API
│           ├── employer.ts     #    Employer API
│           ├── categories.ts   #    Categories API
│           ├── search.ts       #    Search API
│           ├── notifications.ts#    Notifications API
│           ├── upload.ts       #    File upload API
│           └── cv.ts           #    CV API
│
├── .env.local                  # 🔒 Biến môi trường (KHÔNG commit)
├── .gitignore                  # Git ignore rules
├── components.json             # Shadcn UI configuration
├── next.config.ts              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
├── postcss.config.mjs          # PostCSS configuration
├── eslint.config.mjs           # ESLint configuration
├── package.json                # Dependencies & scripts
└── README.md                   # 📖 File này
```

---

## 💻 Hướng dẫn phát triển

### Quy ước đặt tên

| Loại | Quy ước | Ví dụ |
|---|---|---|
| Component | PascalCase | `JobCard.tsx`, `UserLoginForm.tsx` |
| Route (page) | kebab-case (tiếng Việt có dấu) | `viec-lam/`, `dang-nhap/` |
| API service | camelCase | `authApi`, `jobsApi` |
| Hook | camelCase, prefix `use` | `useAuth()`, `useToast()` |
| CSS variable | kebab-case, prefix `--` | `--primary`, `--background` |

### Thêm component Shadcn UI mới

```bash
npx shadcn@latest add <component-name>
# Ví dụ:
npx shadcn@latest add tooltip
```

### Thêm trang mới

1. Tạo thư mục trong `src/app/<ten-trang>/`
2. Thêm file `page.tsx` bên trong
3. Component sẽ tự động được route theo tên thư mục

### Kết nối API

Tất cả API calls đều thông qua service layer tại `src/lib/api/`:

```typescript
import { jobsApi } from '@/lib/api';

// Lấy danh sách việc làm
const response = await jobsApi.getJobs({ page: 1, limit: 10 });

// Tạo việc làm mới (cần auth)
const result = await jobsApi.createJob(jobData);
```

### Design System

Dự án sử dụng **CSS Variables** (oklch color) cho theming, hỗ trợ cả Light và Dark mode:

```css
/* Sử dụng trong Tailwind */
<div className="bg-primary text-primary-foreground" />
<div className="bg-card border border-border" />
```

---

## 🌐 Triển khai

### Vercel (Khuyến nghị)

1. Push code lên GitHub
2. Import project tại [vercel.com](https://vercel.com)
3. Thêm biến môi trường trong Vercel Dashboard
4. Deploy tự động 🚀

### Docker (Tùy chọn)

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t talentai-frontend .
docker run -p 3000:3000 --env-file .env.local talentai-frontend
```

---

## 🤝 Đóng góp

### Quy trình đóng góp

1. **Fork** repository
2. Tạo branch mới: `git checkout -b feature/ten-tinh-nang`
3. Commit changes: `git commit -m "feat: mô tả ngắn gọn"`
4. Push lên branch: `git push origin feature/ten-tinh-nang`
5. Tạo **Pull Request**

### Quy ước commit message

Sử dụng [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Mô tả | Ví dụ |
|---|---|---|
| `feat:` | Tính năng mới | `feat: thêm trang tạo CV` |
| `fix:` | Sửa lỗi | `fix: lỗi đăng nhập trên mobile` |
| `style:` | Thay đổi UI/CSS | `style: cập nhật màu primary` |
| `refactor:` | Tái cấu trúc code | `refactor: tách component Header` |
| `docs:` | Cập nhật tài liệu | `docs: thêm hướng dẫn cài đặt` |
| `chore:` | Việc khác | `chore: cập nhật dependencies` |

---

## 📄 Giấy phép

Dự án này được phát triển phục vụ cho mục đích **đồ án thực tập tốt nghiệp**.

---

<div align="center">

**Được xây dựng với ❤️ bằng Next.js, React & TypeScript**

</div>
