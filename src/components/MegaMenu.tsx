"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import * as Icons from "lucide-react";
import { 
  Code, 
  Briefcase, 
  GraduationCap, 
  Stethoscope, 
  Building2, 
  Palette,
  Calculator,
  Car,
  UtensilsCrossed,
  Plane,
  TrendingUp,
  FileText,
  Users,
  HelpCircle,
  ChevronRight,
  Folder
} from "lucide-react";
import { categoriesApi, Category } from "@/lib/api/categories";

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  type: "viec-lam" | "cong-ty" | "tao-cv" | "blog" | "ho-tro" | null;
}

// Icon color mapping for colorful icons
const getIconColor = (iconName: string) => {
  const colorMap: { [key: string]: string } = {
    Code: "text-blue-500",
    Briefcase: "text-indigo-500",
    GraduationCap: "text-purple-500",
    Stethoscope: "text-red-500",
    Building2: "text-orange-500",
    Palette: "text-pink-500",
    Calculator: "text-green-500",
    Car: "text-cyan-500",
    UtensilsCrossed: "text-amber-500",
    Plane: "text-sky-500",
    TrendingUp: "text-emerald-500",
    FileText: "text-violet-500",
    Users: "text-teal-500",
    HelpCircle: "text-rose-500",
  };
  return colorMap[iconName] || "text-gray-500";
};

// Helper function to get icon component
const getIconComponent = (iconName?: string) => {
  if (!iconName) return Folder;
  try {
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return IconComponent;
    }
  } catch (e) {
    // Icon not found
  }
  return Folder;
};

// Helper function to format job count
const formatJobCount = (count?: number): string => {
  if (!count) return "0";
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
};

export default function MegaMenu({ isOpen, onClose, type }: MegaMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [topCategories, setTopCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    const loadTopCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await categoriesApi.getCategories({
          parent_id: null,
          include_job_count: true,
        });
        if (response.success && response.data?.categories) {
          // Sort by job_count descending and take top 6
          const sorted = [...response.data.categories]
            .sort((a, b) => (b.job_count || 0) - (a.job_count || 0))
            .slice(0, 6);
          setTopCategories(sorted);
        }
      } catch (error) {
        console.error('Error loading top categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };
    
    if (isOpen && (type === "viec-lam" || type === "cong-ty" || type === "tao-cv")) {
      loadTopCategories();
    }
  }, [isOpen, type]);

  // Build menu data dynamically
  const buildMenuData = () => {
    const baseMenuData = {
      "viec-lam": {
        title: "Tìm việc làm",
        columns: [
          {
            title: "Ngành nghề",
            items: loadingCategories 
              ? [
                  { icon: Code, label: "Đang tải...", href: "#", count: "" },
                ]
              : topCategories.map((category) => {
                  const Icon = getIconComponent(category.icon);
                  return {
                    icon: Icon,
                    label: category.name,
                    href: `/nganh-nghe/${category.slug}`,
                    count: formatJobCount(category.job_count),
                  };
                }),
          },
          {
            title: "Tìm kiếm nhanh",
            items: [
              { icon: TrendingUp, label: "Việc làm lương cao", href: "/viec-lam?salary=50+" },
              { icon: Briefcase, label: "Việc làm từ xa", href: "/viec-lam?is_remote=true" },
              { icon: Users, label: "Việc làm part-time", href: "/viec-lam?job_type=Part-time" },
              { icon: Briefcase, label: "Việc làm thực tập", href: "/viec-lam?job_type=Internship" },
              { icon: TrendingUp, label: "Việc làm mới nhất", href: "/viec-lam?sort_by=created_at&order=desc" },
              { icon: Briefcase, label: "Việc làm gấp", href: "/viec-lam?is_urgent=true" },
            ],
          },
          {
            title: "Theo địa điểm",
            items: [
              { label: "Hà Nội", href: "/viec-lam?location=Hà Nội" },
              { label: "Hồ Chí Minh", href: "/viec-lam?location=Hồ Chí Minh" },
              { label: "Đà Nẵng", href: "/viec-lam?location=Đà Nẵng" },
              { label: "Hải Phòng", href: "/viec-lam?location=Hải Phòng" },
              { label: "Cần Thơ", href: "/viec-lam?location=Cần Thơ" },
              { label: "Xem tất cả", href: "/viec-lam", highlight: true },
            ],
          },
        ],
      },
      "cong-ty": {
        title: "Khám phá công ty",
        columns: [
          {
            title: "Công ty nổi bật",
            items: [
              { label: "Công ty công nghệ hàng đầu", href: "/cong-ty?industry=Công nghệ thông tin" },
              { label: "Startup đang phát triển", href: "/cong-ty?company_size=1-10 nhân viên" },
              { label: "Tập đoàn đa quốc gia", href: "/cong-ty?company_size=Trên 1000 nhân viên" },
              { label: "Công ty môi trường tốt", href: "/cong-ty?is_featured=true" },
            ],
          },
          {
            title: "Theo ngành",
            items: loadingCategories 
              ? [
                  { icon: Code, label: "Đang tải...", href: "#" },
                ]
              : topCategories.map((category) => {
                  const Icon = getIconComponent(category.icon);
                  return {
                    icon: Icon,
                    label: category.name,
                    href: `/cong-ty?industry=${encodeURIComponent(category.name)}`,
                  };
                }),
          },
          {
            title: "Tiện ích",
            items: [
              { label: "Đăng ký nhận thông báo", href: "/cong-ty/dang-ky" },
              { label: "Theo dõi công ty", href: "/cong-ty/theo-doi" },
              { label: "Đánh giá công ty", href: "/cong-ty/danh-gia" },
              { label: "Xem tất cả công ty", href: "/cong-ty", highlight: true },
            ],
          },
    ],
  },
  "tao-cv": {
    title: "Tạo CV chuyên nghiệp",
    columns: [
      {
        title: "Mẫu CV",
        items: [
          { label: "CV hiện đại", href: "/tao-cv/mau-hien-dai", count: "50+" },
          { label: "CV cổ điển", href: "/tao-cv/mau-co-dien", count: "30+" },
          { label: "CV sáng tạo", href: "/tao-cv/mau-sang-tao", count: "25+" },
          { label: "CV minimal", href: "/tao-cv/mau-minimal", count: "20+" },
        ],
      },
      {
        title: "Theo ngành nghề",
        items: loadingCategories 
          ? [
              { icon: Code, label: "Đang tải...", href: "#" },
            ]
          : topCategories.map((category) => {
              const Icon = getIconComponent(category.icon);
              return {
                icon: Icon,
                label: `CV ${category.name}`,
                href: `/tao-cv?category=${category.slug}`,
              };
            }),
      },
      {
        title: "Công cụ",
        items: [
          { label: "Tạo CV online miễn phí", href: "/tao-cv/online" },
          { label: "Tải mẫu CV Word", href: "/tao-cv/word" },
          { label: "Tải mẫu CV PDF", href: "/tao-cv/pdf" },
          { label: "Hướng dẫn viết CV", href: "/tao-cv/huong-dan" },
          { label: "Xem tất cả", href: "/tao-cv", highlight: true },
        ],
      },
    ],
  },
  "blog": {
    title: "Tin tức & Blog",
    columns: [
      {
        title: "Danh mục",
        items: [
          { icon: FileText, label: "Cẩm nang công việc", href: "/blog/cam-nang-cong-viec", count: "45" },
          { icon: TrendingUp, label: "Kỹ năng nghề nghiệp", href: "/blog/ky-nang-nghe-nghiep", count: "32" },
          { icon: Briefcase, label: "Tuyển dụng", href: "/blog/tuyen-dung", count: "28" },
          { icon: Users, label: "Phỏng vấn", href: "/blog/phong-van", count: "21" },
          { icon: FileText, label: "CV & Resume", href: "/blog/cv-resume", count: "18" },
          { icon: Building2, label: "Công ty", href: "/blog/cong-ty", count: "12" },
        ],
      },
      {
        title: "Cẩm năng công việc",
        items: [
          { icon: TrendingUp, label: "Kỹ năng mềm", href: "/cam-nang-cong-viec" },
          { icon: Briefcase, label: "Phát triển sự nghiệp", href: "/cam-nang-cong-viec" },
          { icon: FileText, label: "Viết CV hiệu quả", href: "/cam-nang-cong-viec" },
          { icon: Users, label: "Kỹ năng phỏng vấn", href: "/cam-nang-cong-viec" },
          { label: "Xem tất cả", href: "/cam-nang-cong-viec", highlight: true },
        ],
      },
      {
        title: "Mới nhất",
        items: [
          { label: "Tất cả bài viết", href: "/blog", highlight: true },
          { label: "Bài viết nổi bật", href: "/blog" },
          { label: "Xu hướng", href: "/blog" },
        ],
      },
    ],
  },
  "ho-tro": {
    title: "Hỗ trợ & Hướng dẫn",
    columns: [
      {
        title: "Hướng dẫn",
        items: [
          { label: "Hướng dẫn tìm việc", href: "/ho-tro/huong-dan-tim-viec" },
          { label: "Hướng dẫn tạo CV", href: "/ho-tro/huong-dan-tao-cv" },
          { label: "Hướng dẫn ứng tuyển", href: "/ho-tro/huong-dan-ung-tuyen" },
          { label: "Câu hỏi thường gặp", href: "/ho-tro/faq" },
        ],
      },
      {
        title: "Liên hệ",
        items: [
          { icon: HelpCircle, label: "Trung tâm trợ giúp", href: "/ho-tro/trung-tam-tro-giup" },
          { label: "Gửi phản hồi", href: "/ho-tro/phan-hoi" },
          { label: "Báo lỗi", href: "/ho-tro/bao-loi" },
          { label: "Liên hệ với chúng tôi", href: "/ho-tro/lien-he" },
        ],
      },
      {
        title: "Về TalentAI",
        items: [
          { label: "Giới thiệu", href: "/ho-tro/gioi-thieu" },
          { label: "Điều khoản sử dụng", href: "/ho-tro/dieu-khoan" },
          { label: "Chính sách bảo mật", href: "/ho-tro/chinh-sach" },
          { label: "Tuyển dụng", href: "/ho-tro/tuyen-dung" },
        ],
      },
    ],
  },
    };

    return baseMenuData;
  };

  useEffect(() => {
    if (!isOpen || !menuRef.current) return;

    const menuElement = menuRef.current;
    
    const handleWheel = (e: WheelEvent) => {
      e.stopPropagation();
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.stopPropagation();
    };

    menuElement.addEventListener('wheel', handleWheel, { passive: false });
    menuElement.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      menuElement.removeEventListener('wheel', handleWheel);
      menuElement.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isOpen]);

  if (!type) return null;

  const menuData = buildMenuData();
  if (!menuData[type]) return null;

  const data = menuData[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative bg-white shadow-2xl z-50 border-t-2 border-blue-600"
          style={{ pointerEvents: 'auto', backgroundColor: '#ffffff' }}
        >
          <div className="container mx-auto px-5 py-5">
            {/* Header - Enhanced */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-blue-100">
              <h3 className="text-lg font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                {data.title}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all text-xl leading-none w-7 h-7 flex items-center justify-center rounded-lg"
                aria-label="Đóng menu"
              >
                ×
              </button>
            </div>

            {/* Content Grid - Enhanced */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.columns.map((column, colIndex) => (
                <motion.div
                  key={colIndex}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: colIndex * 0.05, duration: 0.2 }}
                  className="relative"
                >
                  <h4 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1 h-4 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></span>
                    {column.title}
                  </h4>
                  <ul className="space-y-1">
                    {column.items.map((item, itemIndex) => {
                      const Icon = item.icon;
                      const iconName = Icon?.name || "";
                      const iconColorClass = Icon ? getIconColor(iconName) : "";
                      
                      return (
                        <motion.li
                          key={itemIndex}
                          whileHover={{ x: 3 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Link
                            href={item.href}
                            className={`flex items-center justify-between group py-2 px-3 rounded-lg transition-all ${
                              item.highlight
                                ? "text-blue-600 font-semibold bg-gradient-to-r from-blue-50 to-blue-100/50 border border-blue-200/50"
                                : "text-gray-700 hover:text-blue-600 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent border border-transparent hover:border-blue-100"
                            }`}
                            onClick={onClose}
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                              {Icon && (
                                <div className={`p-1.5 rounded-md bg-white shadow-sm group-hover:shadow-md transition-all ${
                                  item.highlight 
                                    ? "bg-blue-50" 
                                    : ""
                                }`}>
                                  <Icon className={`h-4 w-4 flex-shrink-0 transition-all ${iconColorClass} group-hover:scale-110`} />
                                </div>
                              )}
                              <span className="text-sm font-medium truncate">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                              {item.count && (
                                <span className="text-xs text-blue-600 bg-gradient-to-r from-blue-50 to-blue-100 px-2 py-1 rounded-md font-semibold whitespace-nowrap border border-blue-200/50">
                                  {item.count}
                                </span>
                              )}
                              {item.highlight && (
                                <ChevronRight className="h-4 w-4 text-blue-600 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                              )}
                            </div>
                          </Link>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
